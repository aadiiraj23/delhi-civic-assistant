import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { FileText, Clock, AlertCircle, CheckCircle, TrendingUp, Plus, Eye, MessageSquare } from 'lucide-react'

export default function RTITrackingDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [rtiApplications, setRtiApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    active: 0,
    pending_response: 0,
    overdue: 0
  })

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    if (user) {
      loadRTIApplications()
    }
  }, [user])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/auth')
    } else {
      setUser(user)
    }
  }

  const loadRTIApplications = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('rti_applications')
        .select(`
          *,
          pio:pio_directory(department_name, pio_name)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Calculate days remaining for each application
      const processedData = (data || []).map(app => {
        if (app.response_due_date) {
          const dueDate = new Date(app.response_due_date)
          const now = new Date()
          const daysRemaining = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
          return { ...app, days_remaining: daysRemaining }
        }
        return app
      })

      setRtiApplications(processedData)

      // Calculate stats
      const activeCount = processedData.filter(app => app.status === 'filed' || app.status === 'acknowledged').length
      const pendingCount = processedData.filter(app => app.status === 'filed').length
      const overdueCount = processedData.filter(app => app.days_remaining <= 0 && app.status !== 'response_received').length

      setStats({
        active: activeCount,
        pending_response: pendingCount,
        overdue: overdueCount
      })
    } catch (error) {
      console.error('Error loading RTI applications:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      draft: { color: 'bg-gray-500', text: 'Draft' },
      filed: { color: 'bg-blue-500', text: 'Filed' },
      acknowledged: { color: 'bg-yellow-500', text: 'Acknowledged' },
      response_received: { color: 'bg-green-500', text: 'Response Received' },
      overdue: { color: 'bg-red-500', text: 'Overdue' },
      appeal_ready: { color: 'bg-orange-500', text: 'Appeal Ready' }
    }
    const badge = badges[status] || badges.draft
    return (
      <span className={`px-3 py-1 ${badge.color} text-white text-xs font-bold rounded-full`}>
        {badge.text}
      </span>
    )
  }

  const getProgressBar = (daysRemaining) => {
    const totalDays = 30
    const percentage = Math.max(0, Math.min(100, (daysRemaining / totalDays) * 100))
    
    let colorClass = 'bg-green-500'
    if (percentage < 20) colorClass = 'bg-red-500'
    else if (percentage < 50) colorClass = 'bg-yellow-500'

    return (
      <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2.5">
        <div
          className={`${colorClass} h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    )
  }

  const handleGenerateAppeal = async (application) => {
    const confirmAppeal = window.confirm(
      `Generate First Appeal for RTI to ${application.pio?.department_name}?\n\n` +
      `This will create an appeal letter citing Section 19(1) for non-response within 30 days.`
    )

    if (confirmAppeal) {
      try {
        // Update status to appeal_ready
        const { error } = await supabase
          .from('rti_applications')
          .update({ status: 'appeal_ready' })
          .eq('id', application.id)

        if (error) throw error

        alert('✅ Appeal Status Updated!\n\nNavigate to Appeal Templates to generate the appeal letter.')
        loadRTIApplications()
      } catch (error) {
        console.error('Error updating status:', error)
        alert('Error updating status. Please try again.')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                RTI Tracking Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Monitor filed applications, track response deadlines, and manage appeals
              </p>
            </div>
            <button
              onClick={() => navigate('/rti')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition font-bold shadow-lg flex items-center gap-2"
            >
              <Plus size={20} />
              File New RTI
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase">Active RTIs</p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white mt-2">{stats.active}</p>
              </div>
              <div className="p-4 bg-blue-100 dark:bg-blue-900 rounded-full">
                <FileText className="text-blue-600 dark:text-blue-400" size={32} />
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              Filed or acknowledged applications
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase">Pending PIO Response</p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white mt-2">{stats.pending_response}</p>
              </div>
              <div className="p-4 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                <Clock className="text-yellow-600 dark:text-yellow-400" size={32} />
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              Awaiting information from department
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase">Overdue / Appeal Ready</p>
                <p className="text-4xl font-bold text-red-600 dark:text-red-400 mt-2">{stats.overdue}</p>
              </div>
              <div className="p-4 bg-red-100 dark:bg-red-900 rounded-full">
                <AlertCircle className="text-red-600 dark:text-red-400" size={32} />
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              Action required - File first appeal
            </p>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Filed RTI Applications</h2>
          </div>

          {isLoading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-4">Loading applications...</p>
            </div>
          ) : rtiApplications.length === 0 ? (
            <div className="text-center py-16">
              <FileText className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={64} />
              <p className="text-gray-600 dark:text-gray-400 mb-4">No RTI applications filed yet</p>
              <button
                onClick={() => navigate('/rti')}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
              >
                File Your First RTI
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      RTI Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Filed Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Status / Timer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                  {rtiApplications.map((app) => (
                    <tr
                      key={app.id}
                      className={`hover:bg-gray-50 dark:hover:bg-slate-700 transition ${
                        app.days_remaining <= 0 && app.status !== 'response_received' ? 'bg-red-50 dark:bg-red-900/20' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {app.rti_application_number || `RTI-${app.id.substring(0, 8).toUpperCase()}`}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {app.plain_query.substring(0, 60)}...
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {app.pio?.department_name || 'Not specified'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {app.pio?.pio_name || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {app.filed_date ? new Date(app.filed_date).toLocaleDateString() : 'Not filed'}
                        </div>
                        {app.response_due_date && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Due: {new Date(app.response_due_date).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="mb-2">
                          {getStatusBadge(app.status)}
                        </div>
                        {app.filed_date && app.days_remaining !== undefined && (
                          <div>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className={`font-bold ${
                                app.days_remaining <= 0 ? 'text-red-600 dark:text-red-400' :
                                app.days_remaining <= 7 ? 'text-yellow-600 dark:text-yellow-400' :
                                'text-gray-600 dark:text-gray-400'
                              }`}>
                                {app.days_remaining <= 0 ? 'OVERDUE' : `${app.days_remaining} days left`}
                              </span>
                            </div>
                            {getProgressBar(app.days_remaining)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              // Store RTI data in sessionStorage for viewing
                              sessionStorage.setItem('viewRTI', JSON.stringify(app))
                              navigate('/rti', { state: { viewMode: true, rtiData: app } })
                            }}
                            className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          {app.days_remaining <= 0 && app.status !== 'response_received' && (
                            <button
                              onClick={() => handleGenerateAppeal(app)}
                              className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-xs font-bold flex items-center gap-1 animate-pulse"
                            >
                              <MessageSquare size={14} />
                              GENERATE APPEAL
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 dark:bg-slate-800 rounded-lg p-6 border border-blue-200 dark:border-slate-700">
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-3">
            📚 RTI Timeline & Appeals Guide
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-blue-800 dark:text-blue-200">
            <div>
              <p className="font-semibold mb-2">⏰ Response Timeline:</p>
              <ul className="space-y-1 ml-4">
                <li>• PIO must respond within <strong>30 days</strong> (Section 7(1))</li>
                <li>• Life/liberty matters: <strong>48 hours</strong></li>
                <li>• Third party involved: <strong>35-40 days</strong></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-2">📨 Appeal Process:</p>
              <ul className="space-y-1 ml-4">
                <li>• <strong>First Appeal:</strong> Within 30 days to First Appellate Authority</li>
                <li>• <strong>Second Appeal:</strong> Within 90 days to Information Commission</li>
                <li>• Penalty: Up to Rs. 25,000 for non-compliance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
