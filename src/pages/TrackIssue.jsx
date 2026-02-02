import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function TrackIssue() {
  const { complaintId } = useParams()
  const navigate = useNavigate()
  const [issue, setIssue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchIssue()

    // Real-time subscription for updates
    const subscription = supabase
      .channel(`issue-${complaintId}`)
      .on('postgres_changes', 
        { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'issues',
          filter: `complaint_id=eq.${complaintId}`
        },
        (payload) => {
          setIssue(payload.new)
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [complaintId])

  const fetchIssue = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .eq('complaint_id', complaintId)
        .single()

      if (error) throw error
      
      if (!data) {
        setError('Complaint not found')
        return
      }

      setIssue(data)
    } catch (err) {
      console.error('Error fetching issue:', err)
      setError('Failed to load complaint details')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      acknowledged: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      in_progress: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    }
    return colors[status] || colors.reported
  }

  const getStatusIcon = (status) => {
    const icons = {
      reported: 'flag',
      acknowledged: 'visibility',
      in_progress: 'sync',
      resolved: 'check_circle',
    }
    return icons[status] || 'flag'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block size-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[#4c9a80] text-lg">Loading complaint details...</p>
        </div>
      </div>
    )
  }

  if (error || !issue) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#0a1511] rounded-2xl p-8 text-center border border-[#cfe7df] dark:border-[#1e3a30]">
          <span className="material-symbols-outlined text-red-500 text-6xl mb-4">error</span>
          <h1 className="text-2xl font-black text-[#0d1b17] dark:text-white mb-2">
            Complaint Not Found
          </h1>
          <p className="text-[#4c9a80] mb-6">
            {error || 'The complaint ID you entered does not exist.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-[#0d1b17] dark:text-white mb-2">
            Track Your Complaint
          </h1>
          <p className="text-[#4c9a80]">Real-time status updates</p>
        </div>

        {/* Complaint Card */}
        <div className="bg-white dark:bg-[#0a1511] rounded-2xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-primary to-[#0d8562] p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white/80 text-sm mb-1">Complaint ID</p>
                <p className="text-2xl font-black">{issue.complaint_id}</p>
              </div>
              <div className={`px-4 py-2 rounded-full ${getStatusColor(issue.status)} flex items-center gap-2`}>
                <span className="material-symbols-outlined text-sm">{getStatusIcon(issue.status)}</span>
                <span className="font-bold capitalize text-sm">{issue.status.replace('_', ' ')}</span>
              </div>
            </div>
            
            {issue.source === 'whatsapp' && (
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <span className="material-symbols-outlined text-base">phone_android</span>
                <span>Reported via WhatsApp</span>
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="p-6 space-y-6">
            {/* Description */}
            <div>
              <h3 className="text-[#4c9a80] text-sm font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">description</span>
                ISSUE DESCRIPTION
              </h3>
              <p className="text-[#0d1b17] dark:text-white text-lg">
                {issue.description}
              </p>
            </div>

            {/* Category & Severity */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-[#4c9a80] text-sm font-bold mb-2">Category</h3>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">category</span>
                  <span className="text-[#0d1b17] dark:text-white capitalize">{issue.category}</span>
                </div>
              </div>
              <div>
                <h3 className="text-[#4c9a80] text-sm font-bold mb-2">Severity</h3>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-orange-500">priority_high</span>
                  <span className="text-[#0d1b17] dark:text-white capitalize">{issue.severity}</span>
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <h3 className="text-[#4c9a80] text-sm font-bold mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">location_on</span>
                LOCATION
              </h3>
              <p className="text-[#0d1b17] dark:text-white">
                {issue.location || `${issue.location_lat}, ${issue.location_lng}`}
              </p>
            </div>

            {/* Images */}
            {issue.image_urls && issue.image_urls.length > 0 && (
              <div>
                <h3 className="text-[#4c9a80] text-sm font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg">photo_library</span>
                  PHOTOS
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {issue.image_urls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Issue photo ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg border border-[#cfe7df] dark:border-[#1e3a30]"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div>
              <h3 className="text-[#4c9a80] text-sm font-bold mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">schedule</span>
                TIMELINE
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="bg-primary text-white rounded-full p-2">
                    <span className="material-symbols-outlined text-sm">flag</span>
                  </div>
                  <div>
                    <p className="font-bold text-[#0d1b17] dark:text-white">Reported</p>
                    <p className="text-[#4c9a80] text-sm">
                      {new Date(issue.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                {issue.status !== 'reported' && (
                  <div className="flex items-start gap-3">
                    <div className="bg-green-500 text-white rounded-full p-2">
                      <span className="material-symbols-outlined text-sm">{getStatusIcon(issue.status)}</span>
                    </div>
                    <div>
                      <p className="font-bold text-[#0d1b17] dark:text-white capitalize">
                        {issue.status.replace('_', ' ')}
                      </p>
                      <p className="text-[#4c9a80] text-sm">
                        {new Date(issue.updated_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Info */}
            {issue.user_phone && (
              <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4">
                <p className="text-[#4c9a80] text-sm mb-1">Contact Number</p>
                <p className="text-[#0d1b17] dark:text-white font-bold">{issue.user_phone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-[#f8fcfa] dark:bg-[#1e3a31] text-primary px-6 py-3 rounded-lg font-bold hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f] transition-colors"
          >
            Back to Home
          </button>
          <button
            onClick={() => navigate('/map')}
            className="flex-1 bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">map</span>
            View on Map
          </button>
        </div>
      </div>
    </div>
  )
}
