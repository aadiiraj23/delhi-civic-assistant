import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'
import CommentSection from '../components/CommentSection'
import UpvoteButton from '../components/UpvoteButton'
import PredictiveInsights from '../components/PredictiveInsights'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts'

export default function Dashboard() {
  const [issues, setIssues] = useState([])
  const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0, urgent: 0 })
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [selectedIssue, setSelectedIssue] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [topUsers, setTopUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [currentUserRank, setCurrentUserRank] = useState(null)
  const [showReports, setShowReports] = useState(true)
  const [showAnalytics, setShowAnalytics] = useState(true)
  const [activeTab, setActiveTab] = useState('reports') // reports, analytics, predictions
  const navigate = useNavigate()

  useEffect(() => {
    fetchUserIssues()
    fetchLeaderboard()
    
    // Set up real-time subscription with status change notifications
    const subscription = supabase
      .channel('issues_changes')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'issues' },
        async (payload) => {
          const { old: oldIssue, new: newIssue } = payload
          
          // Track status changes and show notifications
          if (oldIssue.status !== newIssue.status) {
            // Calculate points earned for this status change
            let pointsEarned = 0
            if (newIssue.status === 'resolved' && oldIssue.status !== 'resolved') {
              // Resolution bonus based on severity
              const resolutionBonus = {
                low: 40,
                medium: 60,
                high: 80,
                urgent: 100
              }
              pointsEarned = resolutionBonus[newIssue.severity] || 50
              
              // Update user's points
              const { data: { user } } = await supabase.auth.getUser()
              if (user) {
                const { data: profile } = await supabase
                  .from('user_profiles')
                  .select('points')
                  .eq('id', user.id)
                  .single()
                
                if (profile) {
                  await supabase
                    .from('user_profiles')
                    .update({ points: profile.points + pointsEarned })
                    .eq('id', user.id)
                }
              }
            }
            
            const notification = {
              id: Date.now(),
              issueId: newIssue.id,
              oldStatus: oldIssue.status,
              newStatus: newIssue.status,
              timestamp: new Date(),
              description: newIssue.description.substring(0, 50) + '...',
              pointsEarned: pointsEarned
            }
            
            setNotifications(prev => [notification, ...prev].slice(0, 10))
            
            // Show browser notification if permitted
            if (Notification.permission === 'granted') {
              const message = pointsEarned > 0 
                ? `Your issue was resolved! You earned ${pointsEarned} points! 🎉`
                : `Your issue status changed to: ${newIssue.status.replace('_', ' ')}`
              
              new Notification('Issue Status Updated', {
                body: message,
                icon: '/vite.svg'
              })
            }
          }
          
          fetchUserIssues()
        }
      )
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'issues' },
        () => fetchUserIssues()
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchUserIssues = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      navigate('/auth')
      return
    }

    let query = supabase
      .from('issues')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    // Apply filters
    if (filterStatus !== 'all') {
      query = query.eq('status', filterStatus)
    }
    if (filterCategory !== 'all') {
      query = query.eq('category', filterCategory)
    }

    const { data, error } = await query

    if (!error && data) {
      setIssues(data)
      setStats({
        total: data.length,
        active: data.filter(i => !['resolved', 'closed'].includes(i.status)).length,
        resolved: data.filter(i => i.status === 'resolved').length,
        urgent: data.filter(i => i.severity === 'urgent').length
      })
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchUserIssues()
  }, [filterStatus, filterCategory])

  const fetchLeaderboard = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Fetch top 10 users
    const { data: profiles } = await supabase
      .from('user_profiles')
      .select('*')
      .order('points', { ascending: false })
      .limit(10)

    if (profiles) {
      setTopUsers(profiles)
      
      // Find current user's rank
      const userIndex = profiles.findIndex(p => p.id === user.id)
      if (userIndex !== -1) {
        setCurrentUserRank(userIndex + 1)
        setCurrentUser(profiles[userIndex])
      } else {
        // User not in top 10, fetch their profile and rank
        const { data: userProfile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        if (userProfile) {
          setCurrentUser(userProfile)
          const { count } = await supabase
            .from('user_profiles')
            .select('*', { count: 'exact', head: true })
            .gt('points', userProfile.points)
          
          setCurrentUserRank((count || 0) + 1)
        }
      }
    }
  }

  const getLevelInfo = (points) => {
    if (points < 100) return { level: 1, title: 'Citizen', color: 'gray', icon: 'person' }
    if (points < 500) return { level: 2, title: 'Active Citizen', color: 'blue', icon: 'star' }
    if (points < 1000) return { level: 3, title: 'Super Citizen', color: 'purple', icon: 'stars' }
    return { level: 4, title: 'Community Hero', color: 'yellow', icon: 'emoji_events' }
  }

  const getStatusColor = (status) => {
    const colors = {
      reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      acknowledged: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      in_progress: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400',
      resolved: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      closed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
    return colors[status] || colors.reported
  }

  const getSeverityColor = (severity) => {
    const colors = {
      low: 'text-green-600',
      medium: 'text-yellow-600',
      high: 'text-orange-600',
      urgent: 'text-red-600'
    }
    return colors[severity] || colors.medium
  }

  const getCategoryIcon = (category) => {
    const icons = {
      waste: 'delete',
      water: 'water_drop',
      electricity: 'bolt',
      roads: 'road',
      air: 'air',
      other: 'report_problem'
    }
    return icons[category] || 'report_problem'
  }

  const getTimeElapsed = (date) => {
    const now = new Date()
    const past = new Date(date)
    const diffMs = now - past
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        alert('Notifications enabled! You\'ll get alerts when your issues are updated.')
      }
    }
  }

  // Analytics data computation
  const analyticsData = useMemo(() => {
    // Category distribution
    const categoryData = issues.reduce((acc, issue) => {
      const cat = issue.category || 'other'
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {})
    
    const categoryChartData = Object.entries(categoryData).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }))

    // Status distribution
    const statusData = {
      reported: issues.filter(i => i.status === 'reported').length,
      acknowledged: issues.filter(i => i.status === 'acknowledged').length,
      in_progress: issues.filter(i => i.status === 'in_progress').length,
      resolved: issues.filter(i => i.status === 'resolved').length
    }

    const statusChartData = Object.entries(statusData).map(([name, value]) => ({
      name: name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value
    }))

    // Severity distribution
    const severityData = {
      low: issues.filter(i => i.severity === 'low').length,
      medium: issues.filter(i => i.severity === 'medium').length,
      high: issues.filter(i => i.severity === 'high').length,
      urgent: issues.filter(i => i.severity === 'urgent').length
    }

    const severityChartData = Object.entries(severityData).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }))

    // Monthly trend (last 6 months)
    const now = new Date()
    const trendData = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthIssues = issues.filter(issue => {
        const issueDate = new Date(issue.created_at)
        return issueDate.getMonth() === date.getMonth() && issueDate.getFullYear() === date.getFullYear()
      })
      trendData.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        reported: monthIssues.length,
        resolved: monthIssues.filter(i => i.status === 'resolved').length
      })
    }

    return {
      categoryChartData,
      statusChartData,
      severityChartData,
      trendData
    }
  }, [issues])

  const COLORS = ['#10b77f', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

  return (
    <main className="flex-1 bg-background-light dark:bg-background-dark p-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Page Heading */}
            <div className="flex flex-wrap justify-between items-end gap-4">
              <div className="flex flex-col gap-2">
                <h2 className="text-[#0d1b17] dark:text-white text-4xl font-black tracking-tight">
                  Issue Tracking Dashboard
                </h2>
                <p className="text-[#4c9a80] text-lg">Track and manage your civic environmental reports in Delhi.</p>
              </div>
          
          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {Notification.permission === 'default' && (
              <button
                onClick={requestNotificationPermission}
                className="bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] px-4 py-2 rounded-lg font-bold hover:bg-primary hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">notifications</span>
                Enable Alerts
              </button>
            )}
            
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative size-12 rounded-lg bg-white dark:bg-[#0a1511] border border-[#cfe7df] dark:border-[#1e3a30] flex items-center justify-center hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31] transition-colors"
            >
              <span className="material-symbols-outlined text-primary">notifications</span>
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 size-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>
            
            <a href="/report" className="bg-primary text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-[#0ea371] transition-colors shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">add_circle</span>
              Report New Issue
            </a>
          </div>
        </div>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="mb-6 bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden shadow-lg">
            <div className="p-4 border-b border-[#cfe7df] dark:border-[#1e3a30] flex justify-between items-center">
              <h3 className="text-[#0d1b17] dark:text-white text-lg font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">notifications_active</span>
                Recent Status Updates
              </h3>
              <button
                onClick={() => setNotifications([])}
                className="text-[#4c9a80] hover:text-primary text-sm font-bold"
              >
                Clear All
              </button>
            </div>
            
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">notifications_off</span>
                  <p className="text-[#4c9a80]">No new status updates</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-lg p-4 border border-[#cfe7df] dark:border-[#1e3a30] hover:border-primary transition-colors cursor-pointer"
                      onClick={() => {
                        const issue = issues.find(i => i.id === notif.issueId)
                        if (issue) setSelectedIssue(issue)
                        setShowNotifications(false)
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`size-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                          notif.pointsEarned > 0 ? 'bg-yellow-100 dark:bg-yellow-900/20' : 'bg-primary/10'
                        }`}>
                          <span className={`material-symbols-outlined text-lg ${
                            notif.pointsEarned > 0 ? 'text-yellow-600' : 'text-primary'
                          }`}>
                            {notif.pointsEarned > 0 ? 'stars' : 'sync'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[#0d1b17] dark:text-white font-bold mb-1">
                            {notif.pointsEarned > 0 ? '🎉 Issue Resolved!' : 'Status Updated'}
                          </p>
                          <p className="text-[#4c9a80] text-sm mb-2">
                            <span className="capitalize">{notif.oldStatus.replace('_', ' ')}</span> → <span className="capitalize font-bold">{notif.newStatus.replace('_', ' ')}</span>
                          </p>
                          {notif.pointsEarned > 0 && (
                            <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg px-3 py-2 mb-2">
                              <p className="text-yellow-700 dark:text-yellow-500 text-sm font-bold">
                                +{notif.pointsEarned} points earned! 💫
                              </p>
                            </div>
                          )}
                          <p className="text-[#4c9a80] text-xs truncate">{notif.description}</p>
                          <p className="text-[#4c9a80] text-xs mt-1">{getTimeElapsed(notif.timestamp)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1e3a30]/20 rounded-xl p-6 border border-[#cfe7df] dark:border-[#1e3a30]">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">description</span>
              </div>
              <p className="text-[#4c9a80] text-sm font-bold uppercase tracking-wider">Total Reported</p>
            </div>
            <p className="text-[#0d1b17] dark:text-white text-3xl font-black">{stats.total}</p>
          </div>
          
          <div className="bg-white dark:bg-[#1e3a30]/20 rounded-xl p-6 border border-[#cfe7df] dark:border-[#1e3a30]">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-orange-600">pending</span>
              </div>
              <p className="text-[#4c9a80] text-sm font-bold uppercase tracking-wider">Active Issues</p>
            </div>
            <p className="text-[#0d1b17] dark:text-white text-3xl font-black">{stats.active}</p>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/10 rounded-xl p-6 border border-green-500/30">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-green-600">check_circle</span>
              </div>
              <p className="text-green-700 dark:text-green-400 text-sm font-bold uppercase tracking-wider">Resolved</p>
            </div>
            <p className="text-[#0d1b17] dark:text-white text-3xl font-black">{stats.resolved}</p>
          </div>
          
          <div className="bg-red-50 dark:bg-red-900/10 rounded-xl p-6 border border-red-500/30">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-red-600">warning</span>
              </div>
              <p className="text-red-700 dark:text-red-400 text-sm font-bold uppercase tracking-wider">Urgent</p>
            </div>
            <p className="text-[#0d1b17] dark:text-white text-3xl font-black">{stats.urgent}</p>
          </div>
        </div>

        {/* Tabbed Content */}
        <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden mb-6">
          {/* Tab Navigation */}
          <div className="flex border-b border-[#cfe7df] dark:border-[#1e3a30] bg-[#f8fcfa] dark:bg-[#1e3a31]/30">
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 px-6 py-4 font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'reports'
                  ? 'bg-white dark:bg-[#0a1511] text-primary border-b-2 border-primary'
                  : 'text-[#4c9a80] hover:bg-white/50 dark:hover:bg-[#0a1511]/50'
              }`}
            >
              <span className="material-symbols-outlined text-xl">description</span>
              <span className="hidden sm:inline">Your Reports</span>
              <span className="sm:hidden">Reports</span>
              <span className="size-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-black">
                {issues.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 px-6 py-4 font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'analytics'
                  ? 'bg-white dark:bg-[#0a1511] text-primary border-b-2 border-primary'
                  : 'text-[#4c9a80] hover:bg-white/50 dark:hover:bg-[#0a1511]/50'
              }`}
            >
              <span className="material-symbols-outlined text-xl">analytics</span>
              <span className="hidden sm:inline">Visual Analytics</span>
              <span className="sm:hidden">Analytics</span>
            </button>
            <button
              onClick={() => setActiveTab('predictions')}
              className={`flex-1 px-6 py-4 font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'predictions'
                  ? 'bg-white dark:bg-[#0a1511] text-primary border-b-2 border-primary'
                  : 'text-[#4c9a80] hover:bg-white/50 dark:hover:bg-[#0a1511]/50'
              }`}
            >
              <span className="material-symbols-outlined text-xl">insights</span>
              <span>Predictions</span>
            </button>
          </div>

          {/* Tab Content - Your Reports */}
          {activeTab === 'reports' && (
            <div>
              {/* Filters inside Reports tab */}
              <div className="p-6 pb-4 border-b border-[#cfe7df] dark:border-[#1e3a30] bg-[#f8fcfa] dark:bg-[#1e3a31]/30">
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#4c9a80] text-lg">filter_list</span>
                    <span className="text-[#0d1b17] dark:text-white font-bold text-sm">Filter:</span>
                  </div>
                  
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#cfe7df] dark:border-[#1e3a30] bg-white dark:bg-[#0a1511] text-[#0d1b17] dark:text-white text-sm focus:ring-2 focus:ring-primary"
                  >
                    <option value="all">All Status</option>
                    <option value="reported">Reported</option>
                    <option value="acknowledged">Acknowledged</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#cfe7df] dark:border-[#1e3a30] bg-white dark:bg-[#0a1511] text-[#0d1b17] dark:text-white text-sm focus:ring-2 focus:ring-primary"
                  >
                    <option value="all">All Categories</option>
                    <option value="waste">🗑️ Waste</option>
                    <option value="water">💧 Water</option>
                    <option value="electricity">⚡ Electricity</option>
                    <option value="roads">🛣️ Roads</option>
                    <option value="air">🌫️ Air Quality</option>
                    <option value="other">📋 Other</option>
                  </select>
                  
                  {(filterStatus !== 'all' || filterCategory !== 'all') && (
                    <button
                      onClick={() => {
                        setFilterStatus('all')
                        setFilterCategory('all')
                      }}
                      className="px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                      Clear
                    </button>
                  )}
                  
                  <div className="ml-auto text-sm text-[#4c9a80]">
                    Showing {issues.length} issue{issues.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              {/* Issues List */}
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block size-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[#4c9a80] mt-4">Loading your issues...</p>
            </div>
          ) : issues.length === 0 ? (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-[#4c9a80] text-6xl mb-4">report</span>
              <p className="text-[#4c9a80] text-lg mb-2">No issues found</p>
              <p className="text-[#4c9a80] text-sm mb-6">
                {filterStatus !== 'all' || filterCategory !== 'all' 
                  ? 'Try adjusting your filters' 
                  : 'Start by reporting a civic issue!'}
              </p>
              <button
                onClick={() => navigate('/report')}
                className="bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
              >
                Report Your First Issue
              </button>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => {
                    setSelectedIssue(issue)
                    setShowModal(true)
                  }}
                  className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-6 hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`size-12 rounded-lg ${issue.severity === 'urgent' ? 'bg-red-100 dark:bg-red-900/20' : 'bg-primary/10'} flex items-center justify-center flex-shrink-0`}>
                        <span className={`material-symbols-outlined text-2xl ${issue.severity === 'urgent' ? 'text-red-600' : 'text-primary'}`}>
                          {getCategoryIcon(issue.category)}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="text-xs font-bold bg-white dark:bg-[#0a1511] text-primary px-3 py-1 rounded-full uppercase border border-primary/20">
                            {issue.category}
                          </span>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(issue.status)}`}>
                            {issue.status.replace('_', ' ')}
                          </span>
                          <span className={`text-xs font-bold ${getSeverityColor(issue.severity)}`}>
                            {issue.severity.toUpperCase()}
                          </span>
                        </div>
                        
                        <p className="text-[#0d1b17] dark:text-white font-medium mb-2 line-clamp-2">
                          {issue.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm text-[#4c9a80]">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">location_on</span>
                            {issue.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">schedule</span>
                            {new Date(issue.created_at).toLocaleDateString('en-IN', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </span>
                          {issue.image_url && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">image</span>
                              Photo attached
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div onClick={(e) => e.stopPropagation()}>
                        <UpvoteButton issueId={issue.id} initialUpvotes={issue.upvotes || 0} />
                      </div>
                      <button className="text-[#4c9a80] group-hover:text-primary transition-colors">
                        <span className="material-symbols-outlined">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
            </div>
          )}

          {/* Tab Content - Visual Analytics */}
          {activeTab === 'analytics' && issues.length > 0 && (
            <div className="p-6 space-y-6">
              {/* Category Distribution */}
              {analyticsData.categoryChartData.length > 0 && (
                <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
                  <h4 className="text-[#0d1b17] dark:text-white font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">category</span>
                    Category Distribution
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analyticsData.categoryChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {analyticsData.categoryChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Status Distribution */}
              {analyticsData.statusChartData.length > 0 && (
                <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
                  <h4 className="text-[#0d1b17] dark:text-white font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">check_circle</span>
                    Status Breakdown
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analyticsData.statusChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cfe7df" />
                      <XAxis dataKey="name" stroke="#4c9a80" fontSize={12} />
                      <YAxis stroke="#4c9a80" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #cfe7df',
                          borderRadius: '8px'
                        }} 
                      />
                      <Bar dataKey="value" fill="#10b77f" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Severity Distribution */}
              {analyticsData.severityChartData.length > 0 && (
                <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
                  <h4 className="text-[#0d1b17] dark:text-white font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">priority_high</span>
                    Severity Levels
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analyticsData.severityChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#cfe7df" />
                      <XAxis type="number" stroke="#4c9a80" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="#4c9a80" fontSize={12} width={80} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #cfe7df',
                          borderRadius: '8px'
                        }} 
                      />
                      <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                        {analyticsData.severityChartData.map((entry, index) => {
                          const colors = { Low: '#10b77f', Medium: '#f59e0b', High: '#ef4444', Urgent: '#7c3aed' }
                          return <Cell key={`cell-${index}`} fill={colors[entry.name] || '#10b77f'} />
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Monthly Trend */}
              {analyticsData.trendData.length > 0 && (
                <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
                  <h4 className="text-[#0d1b17] dark:text-white font-bold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">trending_up</span>
                    6-Month Trend
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analyticsData.trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cfe7df" />
                      <XAxis dataKey="month" stroke="#4c9a80" fontSize={12} />
                      <YAxis stroke="#4c9a80" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #cfe7df',
                          borderRadius: '8px'
                        }} 
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="reported" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="resolved" 
                        stroke="#10b77f" 
                        strokeWidth={2}
                        dot={{ fill: '#10b77f', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && issues.length === 0 && (
            <div className="p-12 text-center">
              <span className="material-symbols-outlined text-[#4c9a80] text-6xl mb-4">insert_chart</span>
              <p className="text-[#4c9a80] text-lg mb-2">No Data Available</p>
              <p className="text-[#4c9a80] text-sm">Report some issues to see visual analytics!</p>
            </div>
          )}

          {/* Tab Content - Predictions */}
          {activeTab === 'predictions' && (
            <div className="p-6">
              <PredictiveInsights issues={issues} />
            </div>
          )}
        </div>
          </div>

          {/* Leaderboard Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Current User Rank Card */}
            {currentUser && (
              <div className="bg-gradient-to-br from-primary/20 to-primary/5 dark:from-primary/30 dark:to-primary/10 rounded-xl border-2 border-primary p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-primary text-2xl">leaderboard</span>
                  <h3 className="text-[#0d1b17] dark:text-white text-lg font-bold">Your Rank</h3>
                </div>
                <div className="flex items-center gap-4">
                  <div className="size-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                    {currentUser.avatar_url ? (
                      <img src={currentUser.avatar_url} alt="You" className="size-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-primary text-2xl">person</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-[#0d1b17] dark:text-white font-bold text-lg truncate">{currentUser.full_name}</p>
                    <p className="text-[#4c9a80] text-sm">{getLevelInfo(currentUser.points).title}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[#0d1b17] dark:text-white font-black text-3xl">#{currentUserRank}</p>
                    <p className="text-primary font-bold">{currentUser.points} pts</p>
                  </div>
                </div>
              </div>
            )}

            {/* Top 10 Leaderboard */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
              <div className="p-6 border-b border-[#cfe7df] dark:border-[#1e3a30]">
                <h3 className="text-[#0d1b17] dark:text-white text-xl font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">emoji_events</span>
                  Top Citizens
                </h3>
              </div>
              
              <div className="divide-y divide-[#cfe7df] dark:divide-[#1e3a30]">
                {topUsers.length === 0 ? (
                  <div className="p-8 text-center">
                    <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">emoji_events</span>
                    <p className="text-[#4c9a80] text-sm">No rankings yet</p>
                  </div>
                ) : (
                  topUsers.map((user, index) => {
                    const rank = index + 1
                    const levelInfo = getLevelInfo(user.points)
                    const isCurrentUser = currentUser?.id === user.id
                    const getMedal = () => {
                      if (rank === 1) return '🥇'
                      if (rank === 2) return '🥈'
                      if (rank === 3) return '🥉'
                      return null
                    }

                    return (
                      <div
                        key={user.id}
                        className={`p-4 hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31]/30 transition-colors ${
                          isCurrentUser ? 'bg-primary/5 dark:bg-primary/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Rank */}
                          <div className="w-8 text-center flex-shrink-0">
                            {getMedal() ? (
                              <span className="text-2xl">{getMedal()}</span>
                            ) : (
                              <p className="text-[#0d1b17] dark:text-white font-bold">{rank}</p>
                            )}
                          </div>

                          {/* Avatar */}
                          <div className="size-12 rounded-full bg-[#f8fcfa] dark:bg-[#1e3a31] flex items-center justify-center overflow-hidden flex-shrink-0">
                            {user.avatar_url ? (
                              <img src={user.avatar_url} alt={user.full_name} className="size-full object-cover" />
                            ) : (
                              <span className="material-symbols-outlined text-[#4c9a80]">person</span>
                            )}
                          </div>

                          {/* User Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="text-[#0d1b17] dark:text-white font-bold text-sm truncate">
                                {user.full_name}
                                {isCurrentUser && <span className="text-primary text-xs ml-1">(You)</span>}
                              </p>
                              {user.login_streak >= 3 && (
                                <span className="text-sm" title={`${user.login_streak} day streak`}>🔥</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[#4c9a80]">
                              <span className={`material-symbols-outlined text-xs text-${levelInfo.color}-600`}>
                                {levelInfo.icon}
                              </span>
                              <span>{levelInfo.title}</span>
                            </div>
                          </div>

                          {/* Points */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-[#0d1b17] dark:text-white font-black text-lg">{user.points}</p>
                            <p className="text-[#4c9a80] text-xs">pts</p>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
              
              <div className="p-4 border-t border-[#cfe7df] dark:border-[#1e3a30]">
                <button
                  onClick={() => navigate('/profile')}
                  className="w-full bg-primary/10 text-primary px-4 py-3 rounded-lg font-bold hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">person</span>
                  View Your Profile
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Issue Detail Modal */}
        {showModal && selectedIssue && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => {
            setShowModal(false)
            setSelectedIssue(null)
          }}>
            <div className="bg-white dark:bg-[#0a1511] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-white dark:bg-[#0a1511] border-b border-[#cfe7df] dark:border-[#1e3a30] p-6 flex justify-between items-start z-10">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full uppercase">
                      {selectedIssue.category}
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusColor(selectedIssue.status)}`}>
                      {selectedIssue.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-[#0d1b17] dark:text-white text-2xl font-bold">Issue Details</h3>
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
              
              <div className="p-6 space-y-6">
                {/* Image */}
                {selectedIssue.image_url && (
                  <div className="rounded-xl overflow-hidden border border-[#cfe7df] dark:border-[#1e3a30]">
                    <img src={selectedIssue.image_url} alt="Issue" className="w-full h-auto" />
                  </div>
                )}
                
                {/* Description */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[#4c9a80] font-bold uppercase text-sm">Description</h4>
                    <UpvoteButton issueId={selectedIssue.id} initialUpvotes={selectedIssue.upvotes || 0} />
                  </div>
                  <p className="text-[#0d1b17] dark:text-white leading-relaxed">{selectedIssue.description}</p>
                </div>
                
                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4">
                    <p className="text-[#4c9a80] text-sm mb-1">Location</p>
                    <p className="text-[#0d1b17] dark:text-white font-bold">{selectedIssue.location}</p>
                  </div>
                  <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4">
                    <p className="text-[#4c9a80] text-sm mb-1">Severity</p>
                    <p className={`font-bold capitalize ${getSeverityColor(selectedIssue.severity)}`}>{selectedIssue.severity}</p>
                  </div>
                  <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4">
                    <p className="text-[#4c9a80] text-sm mb-1">Reported On</p>
                    <p className="text-[#0d1b17] dark:text-white font-bold">
                      {new Date(selectedIssue.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4">
                    <p className="text-[#4c9a80] text-sm mb-1">Last Updated</p>
                    <p className="text-[#0d1b17] dark:text-white font-bold">
                      {new Date(selectedIssue.updated_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                
                {/* Status Timeline */}
                <div>
                  <h4 className="text-[#4c9a80] font-bold mb-4 uppercase text-sm">Status Timeline</h4>
                  <div className="relative pl-8 space-y-6">
                    <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-[#cfe7df] dark:bg-[#1e3a30]"></div>
                    
                    <div className="relative">
                      <div className={`absolute left-[-1.75rem] size-5 rounded-full border-4 ${
                        selectedIssue.status === 'reported' ? 'bg-blue-500 border-blue-200' : 'bg-white dark:bg-[#0a1511] border-blue-500'
                      }`}></div>
                      <div>
                        <p className="text-[#0d1b17] dark:text-white font-bold">Reported</p>
                        <p className="text-[#4c9a80] text-sm">Issue submitted to authorities</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className={`absolute left-[-1.75rem] size-5 rounded-full border-4 ${
                        ['acknowledged', 'in_progress', 'resolved'].includes(selectedIssue.status) 
                          ? 'bg-yellow-500 border-yellow-200' 
                          : 'bg-white dark:bg-[#0a1511] border-[#cfe7df] dark:border-[#1e3a30]'
                      }`}></div>
                      <div>
                        <p className="text-[#0d1b17] dark:text-white font-bold">Acknowledged</p>
                        <p className="text-[#4c9a80] text-sm">Authorities reviewed your report</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className={`absolute left-[-1.75rem] size-5 rounded-full border-4 ${
                        ['in_progress', 'resolved'].includes(selectedIssue.status)
                          ? 'bg-orange-500 border-orange-200' 
                          : 'bg-white dark:bg-[#0a1511] border-[#cfe7df] dark:border-[#1e3a30]'
                      }`}></div>
                      <div>
                        <p className="text-[#0d1b17] dark:text-white font-bold">In Progress</p>
                        <p className="text-[#4c9a80] text-sm">Work is being done to fix the issue</p>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <div className={`absolute left-[-1.75rem] size-5 rounded-full border-4 ${
                        selectedIssue.status === 'resolved'
                          ? 'bg-green-500 border-green-200' 
                          : 'bg-white dark:bg-[#0a1511] border-[#cfe7df] dark:border-[#1e3a30]'
                      }`}></div>
                      <div>
                        <p className="text-[#0d1b17] dark:text-white font-bold">Resolved</p>
                        <p className="text-[#4c9a80] text-sm">Issue has been fixed!</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Comments Section */}
                <div className="border-t border-[#cfe7df] dark:border-[#1e3a30] pt-6 mt-6">
                  <CommentSection issueId={selectedIssue.id} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
