import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import CommentSection from '../components/CommentSection'
import UpvoteButton from '../components/UpvoteButton'

// Fix Leaflet default marker icon issue with Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

// Component to recenter map
function RecenterMap({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    try {
      if (center && center.lat && center.lng && map) {
        map.setView([center.lat, center.lng], zoom || map.getZoom(), {
          animate: true,
          duration: 1
        })
      }
    } catch (error) {
      // Silently handle map positioning errors
      console.debug('Map recenter skipped:', error.message)
    }
  }, [center, map, zoom])
  return null
}

export default function CommunityMap() {
  const [issues, setIssues] = useState([])
  const [filteredIssues, setFilteredIssues] = useState([])
  const [selectedIssue, setSelectedIssue] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 })
  const [userLocation, setUserLocation] = useState(null)
  const [mapError, setMapError] = useState(null)
  const [heatmapMode, setHeatmapMode] = useState(false)
  const [searchLocation, setSearchLocation] = useState('')
  const [mapZoom, setMapZoom] = useState(12)
  
  // Ward Wars state
  const [showWardWars, setShowWardWars] = useState(false)
  const [wardStatistics, setWardStatistics] = useState([])
  const [zones, setZones] = useState([])
  const [selectedZone, setSelectedZone] = useState('all')
  const [wardLeaderboard, setWardLeaderboard] = useState([])
  const [loadingWards, setLoadingWards] = useState(false)
  const [showIssueMarkers, setShowIssueMarkers] = useState(true)
  
  const navigate = useNavigate()

  // Zone center coordinates for map navigation
  const zoneCenters = {
    'South Delhi': { lat: 28.5245, lng: 77.2066, zoom: 12 },
    'North Delhi': { lat: 28.7185, lng: 77.1500, zoom: 12 },
    'East Delhi': { lat: 28.6500, lng: 77.2900, zoom: 12 },
    'West Delhi': { lat: 28.6500, lng: 77.0800, zoom: 12 },
    'Central Delhi': { lat: 28.6315, lng: 77.2167, zoom: 13 }
  }

  // Error boundary for map
  useEffect(() => {
    const handleError = (e) => {
      // Ignore Leaflet internal positioning errors
      if (e.message && e.message.includes('_leaflet_pos')) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      console.error('Map Error:', e)
      setMapError(e.message)
    }
    window.addEventListener('error', handleError)
    return () => window.removeEventListener('error', handleError)
  }, [])

  useEffect(() => {
    fetchIssues()
    getUserLocation()
    fetchWardData()
    
    // Real-time subscription for issues
    const issuesSubscription = supabase
      .channel('community_map')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'issues' 
        },
        () => {
          fetchIssues()
        }
      )
      .subscribe()

    // Real-time subscription for ward statistics
    const wardsSubscription = supabase
      .channel('ward_statistics_channel')
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ward_statistics'
        },
        () => {
          fetchWardData()
        }
      )
      .subscribe()

    return () => {
      issuesSubscription.unsubscribe()
      wardsSubscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    applyFilters()
  }, [categoryFilter, statusFilter, severityFilter, issues])

  const getUserLocation = () => {
    if (navigator.geolocation) {
      setMessage('Requesting location access...')
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          console.log('User location obtained:', location)
          setUserLocation(location)
          setMapCenter(location)
          setMessage('')
        },
        (error) => {
          console.log('Location access denied or failed:', error.message)
          setMessage(error.message === 'User denied Geolocation' 
            ? 'Location access denied. Map centered on Delhi.' 
            : 'Could not get your location. Using Delhi center.')
          // Keep Delhi center as default
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      )
    } else {
      setMessage('Geolocation not supported by your browser')
    }
  }
  
  const [message, setMessage] = useState('')

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching issues:', error)
        throw error
      }
      
      if (data) {
        console.log(`Fetched ${data.length} issues from database`)
        // Filter out issues without valid coordinates
        const validIssues = data.filter(issue => 
          issue.location_lat && 
          issue.location_lng && 
          !isNaN(issue.location_lat) && 
          !isNaN(issue.location_lng)
        )
        console.log(`${validIssues.length} issues have valid coordinates`)
        setIssues(validIssues)
        
        // Auto-center on first issue if available and no user location
        if (validIssues.length > 0 && !userLocation) {
          setMapCenter({
            lat: validIssues[0].location_lat,
            lng: validIssues[0].location_lng
          })
        }
      }
    } catch (error) {
      console.error('Error in fetchIssues:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch Ward Wars data
  const fetchWardData = async () => {
    setLoadingWards(true)
    try {
      // Fetch zones
      const { data: zonesData, error: zonesError } = await supabase
        .from('wards_zones')
        .select('*')
        .order('name')

      if (zonesError) throw zonesError
      setZones(zonesData || [])

      // Fetch ward statistics with ward and zone info
      const { data: statsData, error: statsError } = await supabase
        .from('ward_statistics')
        .select(`
          *,
          wards (id, name, code, zone_id),
          wards_zones (id, name, code, color)
        `)
        .not('ward_id', 'is', null)
        .order('total_score', { ascending: false })

      if (statsError) throw statsError
      
      const enrichedStats = (statsData || []).map(stat => ({
        ...stat,
        ward_name: stat.wards?.name || 'Unknown Ward',
        ward_code: stat.wards?.code || 'N/A',
        zone_name: stat.wards_zones?.name || 'Unknown Zone',
        zone_color: stat.wards_zones?.color || '#3b82f6'
      }))

      setWardStatistics(enrichedStats)
      setWardLeaderboard(enrichedStats)
    } catch (error) {
      console.error('Error fetching ward data:', error)
    } finally {
      setLoadingWards(false)
    }
  }

  // Fetch ward data when Ward Wars is enabled
  useEffect(() => {
    if (showWardWars) {
      fetchWardData()
    }
  }, [showWardWars])

  // Filter leaderboard by selected zone
  useEffect(() => {
    if (selectedZone === 'all') {
      setWardLeaderboard(wardStatistics)
    } else {
      setWardLeaderboard(
        wardStatistics.filter(stat => stat.zone_name === selectedZone)
      )
    }
  }, [selectedZone, wardStatistics])

  const applyFilters = () => {
    let filtered = issues

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(issue => issue.category === categoryFilter)
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(issue => issue.status === statusFilter)
    }

    if (severityFilter !== 'all') {
      filtered = filtered.filter(issue => issue.severity === severityFilter)
    }

    setFilteredIssues(filtered)
  }

  const getCategoryIcon = (category) => {
    const icons = {
      waste: 'delete',
      water: 'water_drop',
      electricity: 'electric_bolt',
      roads: 'local_shipping',
      air: 'air',
      other: 'report_problem'
    }
    return icons[category] || 'report_problem'
  }

  const getCategoryColor = (category) => {
    const colors = {
      waste: '#f59e0b',
      water: '#3b82f6',
      electricity: '#eab308',
      roads: '#6b7280',
      air: '#06b6d4',
      other: '#8b5cf6'
    }
    return colors[category] || '#8b5cf6'
  }

  // Create custom marker icon with category color
  const createCustomIcon = (category, severity) => {
    const color = getCategoryColor(category)
    const icon = getCategoryIcon(category)
    const size = severity === 'urgent' ? 40 : severity === 'high' ? 35 : 30
    
    return L.divIcon({
      className: 'custom-marker-icon',
      html: `
        <div style="
          position: relative;
          width: ${size}px;
          height: ${size}px;
        ">
          <div style="
            background-color: ${color};
            width: 100%;
            height: 100%;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 3px 10px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <span class="material-symbols-outlined" style="
              color: white;
              font-size: ${size * 0.5}px;
              transform: rotate(45deg);
            ">${icon}</span>
          </div>
        </div>
      `,
      iconSize: [size, size],
      iconAnchor: [size/2, size],
      popupAnchor: [0, -size]
    })
  }

  // Mock coordinates for Delhi locations (in real app, store in database)
  const getCoordinatesForLocation = (issue) => {
    // Use actual coordinates from database if available
    if (issue.location_lat && issue.location_lng) {
      return {
        lat: parseFloat(issue.location_lat),
        lng: parseFloat(issue.location_lng)
      }
    }
    
    // Fallback: Delhi center if no coordinates
    console.warn(`Issue ${issue.id} missing coordinates, using Delhi center`)
    return { lat: 28.6139, lng: 77.2090 }
  }

  const getSeverityColor = (severity) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444',
      urgent: '#dc2626'
    }
    return colors[severity] || '#10b981'
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      reported: { label: 'Reported', color: 'blue' },
      acknowledged: { label: 'Acknowledged', color: 'yellow' },
      in_progress: { label: 'In Progress', color: 'orange' },
      resolved: { label: 'Resolved', color: 'green' },
      closed: { label: 'Closed', color: 'gray' }
    }
    return statusMap[status] || statusMap.reported
  }

  const clearFilters = () => {
    setCategoryFilter('all')
    setStatusFilter('all')
    setSeverityFilter('all')
  }

  const getTimeElapsed = (date) => {
    const now = new Date()
    const past = new Date(date)
    const diffMs = now - past
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  return (
    <main className="flex-1 bg-background-light dark:bg-background-dark">
      {mapError && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
          Map Error: {mapError}
        </div>
      )}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar Filter Panel */}
        <aside className="w-80 bg-white dark:bg-[#0a1511] border-r border-[#cfe7df] dark:border-[#1e3a30] overflow-y-auto z-40 flex flex-col">
          <div className="p-6 border-b border-[#cfe7df] dark:border-[#1e3a30]">
            <h1 className="text-[#0d1b17] dark:text-white text-2xl font-black mb-2">Community Map</h1>
            <p className="text-[#4c9a80] text-sm">View civic issues in your area</p>
            
            {/* Ward Wars Toggle */}
            <button
              onClick={() => setShowWardWars(!showWardWars)}
              className={`mt-4 w-full px-4 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 ${
                showWardWars
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                  : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
              }`}
            >
              <span className="material-symbols-outlined">{showWardWars ? 'emoji_events' : 'leaderboard'}</span>
              {showWardWars ? '🏆 Ward Wars Active' : 'View Ward Wars'}
            </button>
          </div>

          {/* Ward Wars Leaderboard or Regular Filters */}
          {showWardWars ? (
            <div className="flex-1 overflow-y-auto">
              {/* Ward Wars Header */}
              <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-b border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl">🏆</span>
                  <h2 className="text-[#0d1b17] dark:text-white text-xl font-black">Ward Wars</h2>
                </div>
                <p className="text-[#4c9a80] text-xs">Which Ward Will Win the Battle for a Cleaner Delhi?</p>
              </div>

              {/* Zone Filter */}
              <div className="p-4 border-b border-[#cfe7df] dark:border-[#1e3a30]">
                <label className="text-[#4c9a80] text-xs font-bold mb-2 block">FILTER BY ZONE</label>
                <select
                  value={selectedZone}
                  onChange={(e) => {
                    const zone = e.target.value
                    setSelectedZone(zone)
                    
                    // Navigate map to selected zone
                    if (zone !== 'all' && zoneCenters[zone]) {
                      setMapCenter({ 
                        lat: zoneCenters[zone].lat, 
                        lng: zoneCenters[zone].lng 
                      })
                      setMapZoom(zoneCenters[zone].zoom)
                    } else if (zone === 'all') {
                      // Reset to Delhi overview
                      setMapCenter({ lat: 28.6139, lng: 77.2090 })
                      setMapZoom(11)
                    }
                  }}
                  className="w-full bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white border border-[#cfe7df] dark:border-[#1e3a30] rounded-lg px-3 py-2 text-sm font-medium cursor-pointer hover:border-[#4c9a80] transition-colors"
                >
                  <option value="all">🗺️ All Zones - Delhi Overview</option>
                  {zones.map(zone => (
                    <option key={zone.id} value={zone.name}>
                      {zone.name === 'South Delhi' ? '🏛️' : 
                       zone.name === 'North Delhi' ? '🏙️' : 
                       zone.name === 'East Delhi' ? '🌅' : 
                       zone.name === 'West Delhi' ? '🌆' : 
                       zone.name === 'Central Delhi' ? '🏛️' : '📍'} {zone.name}
                    </option>
                  ))}
                </select>
                <p className="text-[#4c9a80] text-[10px] mt-1.5 italic">
                  💡 Select a zone to zoom map to that area
                </p>
              </div>

              {/* Leaderboard */}
              <div className="p-4 space-y-3">
                {loadingWards ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                    <p className="text-[#4c9a80] text-sm">Loading leaderboard...</p>
                  </div>
                ) : wardLeaderboard.length === 0 ? (
                  <div className="text-center py-8">
                    <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-3">leaderboard</span>
                    <p className="text-[#4c9a80] text-sm">No ward data available yet</p>
                    <p className="text-[#4c9a80] text-xs mt-1">Issues need to be assigned to wards</p>
                  </div>
                ) : (
                  wardLeaderboard.map((ward, index) => (
                    <div
                      key={ward.ward_id}
                      className={`rounded-xl p-4 border-2 transition-all ${
                        index === 0
                          ? 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30 border-amber-400 shadow-lg'
                          : index === 1
                          ? 'bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-800/30 dark:to-slate-800/30 border-gray-400'
                          : index === 2
                          ? 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border-orange-400'
                          : 'bg-[#f8fcfa] dark:bg-[#1e3a31]/50 border-[#cfe7df] dark:border-[#1e3a30]'
                      }`}
                    >
                      {/* Rank & Ward Name */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`text-2xl font-black ${
                            index === 0 ? 'text-amber-600' :
                            index === 1 ? 'text-gray-600' :
                            index === 2 ? 'text-orange-600' :
                            'text-[#4c9a80]'
                          }`}>
                            {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                          </div>
                          <div>
                            <h3 className="text-[#0d1b17] dark:text-white font-bold text-sm">{ward.ward_name}</h3>
                            <p className="text-[#4c9a80] text-xs">{ward.ward_code}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[#0d1b17] dark:text-white font-black text-lg">{ward.total_score.toFixed(0)}</p>
                          <p className="text-[#4c9a80] text-xs">Score</p>
                        </div>
                      </div>

                      {/* Zone Badge */}
                      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/50 dark:bg-black/20 mb-3">
                        <div 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: ward.zone_color }}
                        ></div>
                        <span className="text-[#4c9a80] text-xs font-medium">{ward.zone_name}</span>
                      </div>

                      {/* Metrics */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-white/50 dark:bg-black/20 rounded-lg p-2">
                          <p className="text-[#4c9a80] mb-1">Resolution</p>
                          <p className="text-[#0d1b17] dark:text-white font-bold">{ward.resolution_rate.toFixed(0)}%</p>
                        </div>
                        <div className="bg-white/50 dark:bg-black/20 rounded-lg p-2">
                          <p className="text-[#4c9a80] mb-1">Response</p>
                          <p className="text-[#0d1b17] dark:text-white font-bold">{ward.avg_response_hours.toFixed(0)}h</p>
                        </div>
                        <div className="bg-white/50 dark:bg-black/20 rounded-lg p-2">
                          <p className="text-[#4c9a80] mb-1">Issues</p>
                          <p className="text-[#0d1b17] dark:text-white font-bold">{ward.total_issues}</p>
                        </div>
                        <div className="bg-white/50 dark:bg-black/20 rounded-lg p-2">
                          <p className="text-[#4c9a80] mb-1">Resolved</p>
                          <p className="text-green-600 font-bold">{ward.resolved_issues}</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[#4c9a80] text-xs">Progress</span>
                          <span className="text-[#0d1b17] dark:text-white text-xs font-bold">{ward.resolution_rate.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              index === 0 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' :
                              index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                              index === 2 ? 'bg-gradient-to-r from-orange-400 to-amber-500' :
                              'bg-gradient-to-r from-[#4c9a80] to-[#26866e]'
                            }`}
                            style={{ width: `${Math.min(ward.resolution_rate, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* Regular Filters */
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
            {/* Category Filter */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-lg">category</span>
                <h3 className="text-[#0d1b17] dark:text-white text-sm font-bold">Category</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    categoryFilter === 'all' 
                      ? 'bg-primary text-white' 
                      : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                  }`}
                >
                  All
                </button>
                {['waste', 'water', 'electricity', 'roads', 'air', 'other'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${
                      categoryFilter === cat 
                        ? 'bg-primary text-white' 
                        : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-lg">pending_actions</span>
                <h3 className="text-[#0d1b17] dark:text-white text-sm font-bold">Status</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    statusFilter === 'all' 
                      ? 'bg-primary text-white' 
                      : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                  }`}
                >
                  All
                </button>
                {['reported', 'acknowledged', 'in_progress', 'resolved'].map(stat => (
                  <button
                    key={stat}
                    onClick={() => setStatusFilter(stat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${
                      statusFilter === stat 
                        ? 'bg-primary text-white' 
                        : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                    }`}
                  >
                    {stat.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity Filter */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-lg">priority_high</span>
                <h3 className="text-[#0d1b17] dark:text-white text-sm font-bold">Severity</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSeverityFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    severityFilter === 'all' 
                      ? 'bg-primary text-white' 
                      : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                  }`}
                >
                  All
                </button>
                {['low', 'medium', 'high', 'urgent'].map(sev => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors capitalize ${
                      severityFilter === sev 
                        ? 'bg-primary text-white' 
                        : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f]'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {/* Clear Filters Button */}
            {(categoryFilter !== 'all' || statusFilter !== 'all' || severityFilter !== 'all') && (
              <button
                onClick={clearFilters}
                className="w-full bg-[#f8fcfa] dark:bg-[#1e3a31] text-primary px-4 py-2 rounded-lg font-bold hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f] transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">filter_alt_off</span>
                Clear Filters
              </button>
            )}

            {/* Stats */}
            <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
              <p className="text-[#4c9a80] text-xs font-bold mb-3">MAP STATS</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[#4c9a80] text-sm">Showing:</span>
                  <span className="text-[#0d1b17] dark:text-white text-xl font-black">{filteredIssues.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4c9a80] text-sm">Total Issues:</span>
                  <span className="text-[#0d1b17] dark:text-white font-bold">{issues.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4c9a80] text-sm">Resolved:</span>
                  <span className="text-green-600 font-bold">{issues.filter(i => i.status === 'resolved').length}</span>
                </div>
              </div>
            </div>
            
            {/* Location Status */}
            {message && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-blue-800 dark:text-blue-300 text-xs">{message}</p>
              </div>
            )}
            </div>
          )}

          {/* Action Buttons - shown for both modes */}
          <div className="p-6 border-t border-[#cfe7df] dark:border-[#1e3a30] space-y-3">
              {userLocation && (
                <button
                  onClick={() => {
                    setMapCenter(userLocation)
                    setMapZoom(15)
                  }}
                  className="w-full bg-[#f8fcfa] dark:bg-[#1e3a31] text-primary px-4 py-3 rounded-lg font-bold hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f] transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">my_location</span>
                  Go to My Location
                </button>
              )}
              <button
                onClick={() => navigate('/report')}
                className="w-full bg-primary text-white px-4 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">add_circle</span>
                Report New Issue
              </button>
            </div>
        </aside>

        {/* Map View */}
        <div className="flex-1 relative bg-[#e7f3ef] dark:bg-[#1e3a31]">
          {/* Map Legend */}
          <div className="absolute top-4 right-4 z-[1000] bg-white dark:bg-[#0a1511] rounded-xl shadow-lg p-4 max-w-xs">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[#0d1b17] dark:text-white font-bold text-sm">Map Legend</p>
              <button
                onClick={() => setShowIssueMarkers(!showIssueMarkers)}
                className="px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1"
                style={{
                  backgroundColor: showIssueMarkers ? '#10b77f' : '#f3f4f6',
                  color: showIssueMarkers ? 'white' : '#6b7280'
                }}
                title={showIssueMarkers ? 'Hide issue markers' : 'Show issue markers'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {showIssueMarkers ? 'visibility' : 'visibility_off'}
                </span>
                <span>Issues</span>
              </button>
            </div>
            <div className="space-y-2">
              {[
                { cat: 'waste', label: 'Waste Management', icon: 'delete' },
                { cat: 'water', label: 'Water Issues', icon: 'water_drop' },
                { cat: 'electricity', label: 'Electricity', icon: 'electric_bolt' },
                { cat: 'roads', label: 'Road Issues', icon: 'local_shipping' },
                { cat: 'air', label: 'Air Quality', icon: 'air' }
              ].map(({ cat, label, icon }) => (
                <div key={cat} className="flex items-center gap-2">
                  <div style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: getCategoryColor(cat),
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid white',
                    flexShrink: 0
                  }}>
                    <span className="material-symbols-outlined" style={{
                      fontSize: '12px',
                      color: 'white'
                    }}>{icon}</span>
                  </div>
                  <span className="text-[#4c9a80] dark:text-[#7ab39d] text-xs">{label}</span>
                </div>
              ))}
              {userLocation && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#cfe7df] dark:border-[#1e3a30]">
                  <div style={{
                    width: '16px',
                    height: '16px',
                    backgroundColor: '#3b82f6',
                    borderRadius: '50%',
                    border: '2px solid white',
                    flexShrink: 0
                  }}></div>
                  <span className="text-[#4c9a80] dark:text-[#7ab39d] text-xs">Your Location</span>
                </div>
              )}
            </div>
          </div>
          
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/80 dark:bg-[#0a1511]/80">
              <div className="text-center">
                <div className="inline-block size-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-[#4c9a80] text-lg">Loading map...</p>
              </div>
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-center">
                <span className="material-symbols-outlined text-[#4c9a80] text-6xl mb-4">map</span>
                <p className="text-[#0d1b17] dark:text-white text-xl font-bold mb-2">No issues to display</p>
                <p className="text-[#4c9a80] mb-6">Try adjusting your filters or report an issue</p>
                <button
                  onClick={clearFilters}
                  className="bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          ) : null}
          
          {/* Leaflet Map */}
          {!loading && (
            <MapContainer
              center={[mapCenter.lat, mapCenter.lng]}
              zoom={12}
              style={{ height: '100%', width: '100%', zIndex: 0 }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <RecenterMap center={mapCenter} zoom={mapZoom} />
              
              {/* User Location Marker */}
              {userLocation && (
                <Marker
                  position={[userLocation.lat, userLocation.lng]}
                  icon={L.divIcon({
                    className: 'custom-marker-icon',
                    html: `
                      <div style="
                        width: 20px;
                        height: 20px;
                        background: #3b82f6;
                        border: 3px solid white;
                        border-radius: 50%;
                        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                      "></div>
                    `,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                  })}
                >
                  <Popup>
                    <div style={{ padding: '8px', textAlign: 'center' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#3b82f6' }}>my_location</span>
                      <p style={{ fontWeight: 'bold', margin: '8px 0 0 0' }}>Your Location</p>
                    </div>
                  </Popup>
                </Marker>
              )}
              
              {/* Issue Markers */}
              {showIssueMarkers && filteredIssues.map((issue) => {
                const coords = getCoordinatesForLocation(issue)
                const statusInfo = getStatusBadge(issue.status)
                
                return (
                  <Marker
                    key={issue.id}
                    position={[coords.lat, coords.lng]}
                    icon={createCustomIcon(issue.category, issue.severity)}
                    eventHandlers={{
                      click: () => setSelectedIssue(issue)
                    }}
                  >
                    <Popup maxWidth={300}>
                      <div style={{ padding: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 'bold',
                            backgroundColor: 'rgba(16, 183, 127, 0.1)',
                            color: '#10b77f',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            textTransform: 'uppercase'
                          }}>
                            {issue.category}
                          </span>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 'bold',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: statusInfo.color === 'blue' ? '#dbeafe' : 
                                           statusInfo.color === 'yellow' ? '#fef3c7' :
                                           statusInfo.color === 'orange' ? '#ffedd5' :
                                           statusInfo.color === 'green' ? '#dcfce7' : '#f3f4f6',
                            color: statusInfo.color === 'blue' ? '#1e40af' : 
                                   statusInfo.color === 'yellow' ? '#92400e' :
                                   statusInfo.color === 'orange' ? '#9a3412' :
                                   statusInfo.color === 'green' ? '#166534' : '#4b5563'
                          }}>
                            {statusInfo.label}
                          </span>
                        </div>
                        <p style={{ 
                          fontWeight: 'bold', 
                          fontSize: '14px', 
                          marginBottom: '8px',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical'
                        }}>{issue.description}</p>
                        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>location_on</span>
                            {issue.location}
                          </p>
                          <p style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>priority_high</span>
                            {issue.severity} priority
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedIssue(issue)
                            setShowModal(true)
                          }}
                          style={{
                            width: '100%',
                            backgroundColor: '#10b77f',
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          View Details
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                )
              })}

              {/* Ward Wars Visualization - Show when Ward Wars mode is active */}
              {showWardWars && wardLeaderboard.map((ward, index) => {
                // Get approximate center for each ward - comprehensive Delhi coverage
                const wardCenters = {
                  // SOUTH DELHI (Original + New)
                  'SD-HK': [28.5494, 77.2001], 'SD-GK': [28.5507, 77.2467], 'SD-SK': [28.5244, 77.2066],
                  'SD-MN': [28.5355, 77.2096], 'SD-MH': [28.5128, 77.1853], 'SD-VV': [28.5672, 77.1598],
                  'SD-CR': [28.5437, 77.2501], 'SD-SJ': [28.5589, 77.1950], 'SD-GP': [28.5597, 77.2068],
                  'SD-CP': [28.5065, 77.1750], 'SD-LS': [28.5268, 77.1983], 'SD-MU': [28.5586, 77.1672],
                  'SD-HN': [28.5406, 77.2289], 'SD-TG': [28.5106, 77.2575], 'SD-SV': [28.4996, 77.2446],
                  'SD-TI': [28.4875, 77.2598], 'SD-AN': [28.5175, 77.2486], 'SD-KH': [28.5421, 77.2789],
                  'SD-DL': [28.4932, 77.2345], 'SD-BP': [28.4939, 77.3089], 'SD-ML': [28.4821, 77.2987],
                  'SD-JP': [28.5128, 77.2867], 'SD-O1': [28.5355, 77.2755], 'SD-O2': [28.5280, 77.2845],
                  'SD-GV': [28.5339, 77.2719], 'SD-KX': [28.5489, 77.2589], 'SD-NE': [28.5586, 77.2435],
                  'SD-EK': [28.5508, 77.2589], 'SD-FC': [28.5641, 77.2597], 'SD-JG': [28.5772, 77.2492],
                  'SD-BH': [28.5758, 77.2389], 'SD-KM': [28.5389, 77.2156], 'SD-PP': [28.5498, 77.1987],
                  'SD-ME': [28.5244, 77.1855],
                  
                  // NORTH DELHI (Original + New)
                  'ND-MT': [28.7185, 77.1942], 'ND-CL': [28.6841, 77.2166], 'ND-RO': [28.7490, 77.0674],
                  'ND-PP': [28.6975, 77.1311], 'ND-JP': [28.7295, 77.1637], 'ND-NR': [28.8543, 77.0889],
                  'ND-BW': [28.7953, 77.0402], 'ND-AP': [28.7996, 77.1357], 'ND-KP': [28.6779, 77.1638],
                  'ND-SZ': [28.6582, 77.2146], 'ND-TN': [28.6969, 77.1464], 'ND-KN': [28.6815, 77.2068],
                  'ND-WB': [28.7189, 77.2480], 'ND-BR': [28.7431, 77.1984], 'ND-TP': [28.7191, 77.2195],
                  'ND-AN': [28.6758, 77.2158], 'ND-AZ': [28.7091, 77.1792], 'ND-BD': [28.7389, 77.1456],
                  'ND-SB2': [28.7789, 77.1156], 'ND-SK': [28.6669, 77.1458], 'ND-PW': [28.6647, 77.1289],
                  'ND-RB': [28.6589, 77.1456], 'ND-SV': [28.6889, 77.1523], 'ND-MP': [28.6831, 77.0842],
                  'ND-SP': [28.6979, 77.0608], 'ND-NJ': [28.6834, 77.0623], 'ND-NT': [28.8123, 77.0945],
                  'ND-PK': [28.8234, 77.1234], 'ND-SI': [28.8745, 77.0856], 'ND-NX': [28.8645, 77.0956],
                  'ND-BX': [28.8053, 77.0502], 'ND-LB': [28.7856, 77.0756], 'ND-HK': [28.8134, 77.0634],
                  'ND-MC': [28.7523, 77.1456],
                  
                  // EAST DELHI (Original + New)
                  'ED-PV': [28.6139, 77.2973], 'ED-MV': [28.6082, 77.2952], 'ED-LN': [28.6358, 77.2777],
                  'ED-SH': [28.6736, 77.2838], 'ED-DG': [28.6860, 77.3176], 'ED-VD': [28.6908, 77.2759],
                  'ED-GN': [28.6621, 77.2695], 'ED-KN': [28.6677, 77.2775], 'ED-GC': [28.6468, 77.2803],
                  'ED-MD': [28.6307, 77.2975], 'ED-AV': [28.6469, 77.3158], 'ED-IP': [28.6337, 77.2807],
                  'ED-KD': [28.6494, 77.3014], 'ED-TL': [28.6106, 77.3068], 'ED-SP': [28.6672, 77.2768],
                  'ED-ST': [28.6589, 77.2689], 'ED-NS': [28.6712, 77.2823], 'ED-TP': [28.6856, 77.2934],
                  'ED-JF': [28.6745, 77.2912], 'ED-MP': [28.6834, 77.2856], 'ED-GP': [28.7123, 77.2934],
                  'ED-JH': [28.7234, 77.2856], 'ED-KK': [28.7345, 77.2978], 'ED-KW': [28.7265, 77.2813],
                  'ED-HV': [28.7156, 77.2745], 'ED-NN': [28.6772, 77.2957], 'ED-SV': [28.7056, 77.2867],
                  'ED-GT': [28.6234, 77.2856], 'ED-KL': [28.6167, 77.3142], 'ED-GH': [28.6823, 77.2734],
                  'ED-BB': [28.6945, 77.2867], 'ED-KP': [28.6108, 77.3013], 'ED-GZ': [28.6456, 77.3234],
                  'ED-M2': [28.5989, 77.3078],
                  
                  // WEST DELHI (Original + New)
                  'WD-JP': [28.6219, 77.0918], 'WD-RG': [28.6419, 77.1212], 'WD-DW': [28.5921, 77.0460],
                  'WD-TN': [28.6403, 77.0938], 'WD-PN': [28.6508, 77.1737], 'WD-UN': [28.6195, 77.0394],
                  'WD-VK': [28.6420, 77.0625], 'WD-SN': [28.6396, 77.1112], 'WD-MN': [28.6586, 77.1045],
                  'WD-MP': [28.6372, 77.1213], 'WD-NL': [28.6822, 77.0671], 'WD-MK': [28.6808, 77.0362],
                  'WD-PL': [28.5538, 77.0925], 'WD-NJ': [28.6093, 76.9798], 'WD-DM': [28.5924, 77.0608],
                  'WD-UE': [28.6095, 77.0494], 'WD-HS': [28.6723, 77.0645], 'WD-MG': [28.6185, 77.0516],
                  'WD-KK': [28.6056, 77.0523], 'WD-BP': [28.6020, 77.0356], 'WD-D1': [28.5789, 77.0456],
                  'WD-D10': [28.5912, 77.0389], 'WD-D19': [28.5834, 77.0512], 'WD-D23': [28.5745, 77.0623],
                  'WD-PE': [28.5623, 77.0834], 'WD-ME': [28.6086, 77.0472], 'WD-PC': [28.5556, 77.0956],
                  'WD-R1': [28.6234, 77.0267], 'WD-R2': [28.6178, 77.0189], 'WD-NX': [28.6154, 76.9542],
                  'WD-CH': [28.5931, 76.9932], 'WD-RW': [28.5823, 76.9756], 'WD-DK': [28.5734, 76.9567],
                  'WD-SM': [28.5645, 76.9378], 'WD-BJ': [28.5556, 76.9689],
                  
                  // CENTRAL DELHI (Original + New)
                  'CD-CP': [28.6315, 77.2167], 'CD-KB': [28.6517, 77.1902], 'CD-PG': [28.6448, 77.2164],
                  'CD-DG': [28.6361, 77.2400], 'CD-CC': [28.6506, 77.2303], 'CD-IG': [28.6129, 77.2295],
                  'CD-CH': [28.5989, 77.1889], 'CD-DE': [28.5967, 77.1848], 'CD-RK': [28.6234, 77.2234],
                  'CD-TM': [28.6178, 77.2345], 'CD-PR': [28.6089, 77.2156], 'CD-SM': [28.6167, 77.2089],
                  'CD-RH': [28.6145, 77.1989], 'CD-JP': [28.6267, 77.2189], 'CD-TO': [28.6323, 77.2234],
                  'CD-CR': [28.6089, 77.2278], 'CD-TT': [28.6045, 77.2134], 'CD-ML': [28.6123, 77.2045],
                  'CD-SH': [28.6356, 77.1989], 'CD-MM': [28.6412, 77.1934], 'CD-RP2': [28.6178, 77.1889],
                  'CD-MR': [28.6289, 77.2467], 'CD-IT': [28.6289, 77.2465], 'CD-PM': [28.6183, 77.2428],
                  'CD-LR': [28.5926, 77.2183], 'CD-NZ': [28.5889, 77.2502], 'CD-RP': [28.6425, 77.1831],
                  'CD-PN': [28.6509, 77.1654], 'CD-MH': [28.6256, 77.2348], 'CD-BK': [28.6282, 77.2202],
                  'CD-DY': [28.6469, 77.2395], 'CD-SR': [28.6664, 77.1894], 'CD-DN': [28.6581, 77.1623],
                  'CD-RN': [28.6433, 77.1778]
                }

                // Skip wards without explicit coordinates to avoid overlap at default location
                const wardCenter = wardCenters[ward.ward_code]
                if (!wardCenter) return null
                
                // Get color based on rank
                let color = '#3b82f6' // Default blue
                if (ward.rank_overall === 1) color = '#f59e0b' // Gold
                else if (ward.rank_overall === 2) color = '#9ca3af' // Silver
                else if (ward.rank_overall === 3) color = '#ea580c' // Bronze
                else if (ward.total_score >= 70) color = '#10b981' // Green for high score
                else if (ward.total_score >= 50) color = '#f59e0b' // Orange for medium
                else color = '#ef4444' // Red for low score

                // Balanced radius for visibility
                let radius = 650 // Base radius in meters
                
                // Top 3 wards get slightly larger circles for emphasis
                if (ward.rank_overall <= 3) {
                  radius = 900
                } else if (ward.total_score >= 70) {
                  radius = 800 // High performers
                } else if (ward.total_score >= 50) {
                  radius = 725 // Medium performers
                } else {
                  radius = 650 // Low performers
                }

                // Only show label for top 10 wards
                const showLabel = index < 10

                return (
                  <Circle
                    key={ward.ward_id}
                    center={wardCenter}
                    radius={radius}
                    pathOptions={{
                      fillColor: color,
                      fillOpacity: 0.12,
                      color: color,
                      weight: 2,
                      opacity: 0.6
                    }}
                  >
                    {/* Compact label on hover */}
                    <Tooltip direction="top" opacity={0.95} className="ward-hover-label">
                      <div style={{
                        background: 'white',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        border: `2px solid ${color}`,
                        minWidth: '140px'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px',
                          marginBottom: '4px'
                        }}>
                          <span style={{ fontSize: '16px' }}>
                            {ward.rank_overall === 1 ? '🏆' : 
                             ward.rank_overall === 2 ? '🥈' : 
                             ward.rank_overall === 3 ? '🥉' : `#${ward.rank_overall}`}
                          </span>
                          <div>
                            <div style={{ 
                              fontWeight: 'bold', 
                              fontSize: '13px',
                              color: '#0d1b17',
                              lineHeight: '1.2'
                            }}>
                              {ward.ward_name}
                            </div>
                            <div style={{ fontSize: '10px', color: '#6b7280' }}>
                              {ward.ward_code}
                            </div>
                          </div>
                        </div>
                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          fontSize: '11px',
                          paddingTop: '4px',
                          borderTop: '1px solid #e5e7eb'
                        }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ color: '#6b7280', fontSize: '9px' }}>Score</div>
                            <div style={{ fontWeight: 'bold', color: color }}>
                              {ward.total_score.toFixed(0)}
                            </div>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ color: '#6b7280', fontSize: '9px' }}>Issues</div>
                            <div style={{ fontWeight: 'bold', color: '#0d1b17' }}>
                              {ward.total_issues}
                            </div>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ color: '#6b7280', fontSize: '9px' }}>Resolved</div>
                            <div style={{ fontWeight: 'bold', color: '#10b981' }}>
                              {ward.resolved_issues}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Tooltip>
                    
                    {/* Compact permanent label only for top 10 */}
                    {showLabel && (
                      <Tooltip permanent direction="center" className="ward-rank-label">
                        <div style={{
                          background: color,
                          padding: '4px 8px',
                          borderRadius: '12px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                          border: '2px solid white'
                        }}>
                          <div style={{ 
                            fontWeight: 'bold', 
                            fontSize: '11px',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            <span>
                              {ward.rank_overall === 1 ? '🏆' : 
                               ward.rank_overall === 2 ? '🥈' : 
                               ward.rank_overall === 3 ? '🥉' : `#${ward.rank_overall}`}
                            </span>
                            <span style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                              {ward.ward_name}
                            </span>
                          </div>
                        </div>
                      </Tooltip>
                    )}
                  </Circle>
                )
              })}
            </MapContainer>
          )}
        </div>

        {/* Issue Detail Modal */}
        {showModal && selectedIssue && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => {
            setShowModal(false)
            setSelectedIssue(null)
          }}>
            <div className="bg-white dark:bg-[#0a1511] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-white dark:bg-[#0a1511] border-b border-[#cfe7df] dark:border-[#1e3a30] p-6 flex justify-between items-start z-10">
                <div>
                  <h3 className="text-[#0d1b17] dark:text-white text-2xl font-bold mb-2">Issue Details</h3>
                  <p className="text-[#4c9a80]">Reported from community map</p>
                </div>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setSelectedIssue(null)
                  }}
                  className="size-10 rounded-full bg-[#f8fcfa] dark:bg-[#1e3a31] flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              
              <div className="p-6">
                {selectedIssue.image_url && (
                  <div className="mb-6 rounded-xl overflow-hidden">
                    <img 
                      src={selectedIssue.image_url} 
                      alt="Issue" 
                      className="w-full h-80 object-cover"
                    />
                  </div>
                )}

                <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-6 mb-6">
                  <div className="flex items-start justify-between mb-4">
                    <p className="text-[#0d1b17] dark:text-white font-medium flex-1">{selectedIssue.description}</p>
                    <UpvoteButton issueId={selectedIssue.id} initialUpvotes={selectedIssue.upvotes || 0} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-[#4c9a80] mb-1">Location</p>
                      <p className="text-[#0d1b17] dark:text-white font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">location_on</span>
                        {selectedIssue.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4c9a80] mb-1">Category</p>
                      <p className="text-[#0d1b17] dark:text-white font-bold capitalize">{selectedIssue.category}</p>
                    </div>
                    <div>
                      <p className="text-[#4c9a80] mb-1">Severity</p>
                      <p 
                        className="font-bold capitalize"
                        style={{ color: getSeverityColor(selectedIssue.severity) }}
                      >
                        {selectedIssue.severity}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4c9a80] mb-1">Status</p>
                      <p className="text-[#0d1b17] dark:text-white font-bold capitalize">
                        {selectedIssue.status.replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4c9a80] mb-1">Reported</p>
                      <p className="text-[#0d1b17] dark:text-white font-bold">
                        {new Date(selectedIssue.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#4c9a80] mb-1">Last Updated</p>
                      <p className="text-[#0d1b17] dark:text-white font-bold">
                        {new Date(selectedIssue.updated_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="mb-6 border-t border-[#cfe7df] dark:border-[#1e3a30] pt-6">
                  <CommentSection issueId={selectedIssue.id} />
                </div>

                <button
                  onClick={() => {
                    setShowModal(false)
                    setSelectedIssue(null)
                    navigate('/dashboard')
                  }}
                  className="w-full bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">dashboard</span>
                  View in Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
