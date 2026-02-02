import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabaseClient'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function AuthorityDashboard() {
  const [user, setUser] = useState(null)
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterSeverity, setFilterSeverity] = useState('all')
  const [selectedIssues, setSelectedIssues] = useState([])
  const [bulkStatus, setBulkStatus] = useState('')
  const [activeTab, setActiveTab] = useState('issues') // issues, analytics

  // Fetch user and issues
  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
        console.log('Authority user:', user?.email)

        // Fetch all issues (in production, filter by authority jurisdiction)
        const { data: issuesData, error } = await supabase
          .from('issues')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error fetching issues:', error)
          throw error
        }
        console.log('Fetched issues:', issuesData?.length || 0, issuesData)
        setIssues(issuesData || [])
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('authority-issues')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'issues' },
        (payload) => {
          console.log('Real-time update:', payload)
          if (payload.eventType === 'INSERT') {
            setIssues(prev => [payload.new, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setIssues(prev => prev.map(issue => 
              issue.id === payload.new.id ? payload.new : issue
            ))
          }
        }
      )
      .subscribe()

    return () => subscription.unsubscribe()
  }, [])

  // Filter issues
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      if (filterStatus !== 'all' && issue.status !== filterStatus) return false
      if (filterCategory !== 'all' && issue.category !== filterCategory) return false
      if (filterSeverity !== 'all' && issue.severity !== filterSeverity) return false
      return true
    })
  }, [issues, filterStatus, filterCategory, filterSeverity])

  // Analytics data
  const analyticsData = useMemo(() => {
    const statusData = [
      { name: 'Reported', value: issues.filter(i => i.status === 'reported').length, color: '#3b82f6' },
      { name: 'Acknowledged', value: issues.filter(i => i.status === 'acknowledged').length, color: '#f59e0b' },
      { name: 'In Progress', value: issues.filter(i => i.status === 'in_progress').length, color: '#8b5cf6' },
      { name: 'Resolved', value: issues.filter(i => i.status === 'resolved').length, color: '#10b77f' }
    ]

    const categoryData = [
      { name: 'Waste', value: issues.filter(i => i.category === 'waste').length },
      { name: 'Water', value: issues.filter(i => i.category === 'water').length },
      { name: 'Air', value: issues.filter(i => i.category === 'air').length },
      { name: 'Transport', value: issues.filter(i => i.category === 'transport').length },
      { name: 'Energy', value: issues.filter(i => i.category === 'energy').length }
    ]

    const severityData = [
      { name: 'Low', value: issues.filter(i => i.severity === 'low').length, color: '#10b77f' },
      { name: 'Medium', value: issues.filter(i => i.severity === 'medium').length, color: '#f59e0b' },
      { name: 'High', value: issues.filter(i => i.severity === 'high').length, color: '#ef4444' },
      { name: 'Urgent', value: issues.filter(i => i.severity === 'urgent').length, color: '#dc2626' }
    ]

    return { statusData, categoryData, severityData }
  }, [issues])

  // Update issue status
  async function updateIssueStatus(issueId, newStatus, updateText = '', resolutionData = {}) {
    try {
      console.log('Updating issue:', { issueId, newStatus, updateText, resolutionData })
      
      // Prepare update payload
      const updatePayload = {
        status: newStatus,
        updated_at: new Date().toISOString()
      }

      // Add resolution data if status is resolved
      if (newStatus === 'resolved') {
        updatePayload.resolved_at = new Date().toISOString()
        if (resolutionData.resolution_proof_url) {
          updatePayload.resolution_proof_url = resolutionData.resolution_proof_url
        }
        if (resolutionData.admin_response) {
          updatePayload.admin_response = resolutionData.admin_response
        }
        if (user?.id) {
          updatePayload.resolved_by = user.id
        }
      }

      console.log('Update payload:', updatePayload)

      // Update issue
      const { data: updatedData, error: updateError } = await supabase
        .from('issues')
        .update(updatePayload)
        .eq('id', issueId)
        .select()

      if (updateError) {
        console.error('Update error:', updateError)
        throw updateError
      }

      console.log('Update successful, data:', updatedData)

      if (updateError) throw updateError

      // Add status update record
      const { error: insertError } = await supabase
        .from('issue_updates')
        .insert({
          issue_id: issueId,
          status: newStatus,
          update_text: updateText || `Status changed to ${newStatus}`,
          updated_by: user.id
        })

      if (insertError) throw insertError

      // Fetch updated issue to ensure UI reflects changes
      const { data: updatedIssue, error: fetchError } = await supabase
        .from('issues')
        .select('*')
        .eq('id', issueId)
        .single()

      if (!fetchError && updatedIssue) {
        setIssues(prev => prev.map(issue => 
          issue.id === issueId ? updatedIssue : issue
        ))
      }

      alert('Issue status updated successfully!')
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status: ' + error.message)
    }
  }

  // Bulk status update
  async function handleBulkStatusUpdate() {
    if (selectedIssues.length === 0) {
      alert('Please select at least one issue')
      return
    }
    if (!bulkStatus) {
      alert('Please select a status')
      return
    }

    try {
      const updatePromises = selectedIssues.map(issueId => 
        updateIssueStatus(issueId, bulkStatus, `Bulk status update to ${bulkStatus}`)
      )
      await Promise.all(updatePromises)
      setSelectedIssues([])
      setBulkStatus('')
      alert(`Successfully updated ${selectedIssues.length} issues`)
    } catch (error) {
      console.error('Error with bulk update:', error)
      alert('Failed to update some issues')
    }
  }

  // Toggle issue selection
  function toggleIssueSelection(issueId) {
    setSelectedIssues(prev => 
      prev.includes(issueId) 
        ? prev.filter(id => id !== issueId)
        : [...prev, issueId]
    )
  }

  // Select all filtered issues
  function toggleSelectAll() {
    if (selectedIssues.length === filteredIssues.length) {
      setSelectedIssues([])
    } else {
      setSelectedIssues(filteredIssues.map(issue => issue.id))
    }
  }

  const COLORS = ['#10b77f', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-green-600">shield_person</span>
            Authority Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Manage and resolve civic issues efficiently</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Issues</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{issues.length}</p>
              </div>
              <span className="material-symbols-outlined text-5xl text-blue-500">report</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Pending</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                  {issues.filter(i => i.status === 'reported').length}
                </p>
              </div>
              <span className="material-symbols-outlined text-5xl text-orange-500">pending</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">In Progress</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                  {issues.filter(i => i.status === 'in_progress').length}
                </p>
              </div>
              <span className="material-symbols-outlined text-5xl text-purple-500">sync</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Resolved</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                  {issues.filter(i => i.status === 'resolved').length}
                </p>
              </div>
              <span className="material-symbols-outlined text-5xl text-green-500">check_circle</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('issues')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'issues'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <span className="material-symbols-outlined">list</span>
            Issue Management
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <span className="material-symbols-outlined">analytics</span>
            Analytics
          </button>
        </div>

        {/* Issues Management Tab */}
        {activeTab === 'issues' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            {/* Filters */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Filter by Status
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">All Status</option>
                    <option value="reported">Reported</option>
                    <option value="acknowledged">Acknowledged</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Filter by Category
                  </label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">All Categories</option>
                    <option value="waste">Waste Management</option>
                    <option value="water">Water Supply</option>
                    <option value="air">Air Quality</option>
                    <option value="transport">Transportation</option>
                    <option value="energy">Energy</option>
                  </select>
                </div>

                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Filter by Severity
                  </label>
                  <select
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="all">All Severity</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setFilterStatus('all')
                    setFilterCategory('all')
                    setFilterSeverity('all')
                  }}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors mt-7"
                >
                  Clear Filters
                </button>
              </div>

              {/* Bulk Actions */}
              {selectedIssues.length > 0 && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                      {selectedIssues.length} issue(s) selected
                    </p>
                    <select
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value)}
                      className="px-3 py-2 border border-blue-300 dark:border-blue-700 rounded-lg bg-white dark:bg-gray-700 text-sm"
                    >
                      <option value="">Select Status</option>
                      <option value="acknowledged">Acknowledge</option>
                      <option value="in_progress">Mark In Progress</option>
                      <option value="resolved">Mark Resolved</option>
                    </select>
                    <button
                      onClick={handleBulkStatusUpdate}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      Update Selected
                    </button>
                    <button
                      onClick={() => setSelectedIssues([])}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
                    >
                      Clear Selection
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Issues List */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-gray-700 dark:text-gray-300">
                  Showing <span className="font-semibold">{filteredIssues.length}</span> issue(s)
                </p>
                <button
                  onClick={toggleSelectAll}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {selectedIssues.length === filteredIssues.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              <div className="space-y-4">
                {filteredIssues.map(issue => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    isSelected={selectedIssues.includes(issue.id)}
                    onToggleSelect={() => toggleIssueSelection(issue.id)}
                    onUpdateStatus={updateIssueStatus}
                  />
                ))}

                {filteredIssues.length === 0 && (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-6xl text-gray-400 dark:text-gray-600">inbox</span>
                    <p className="text-gray-500 dark:text-gray-400 mt-4">No issues found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Status Distribution */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">donut_small</span>
                Status Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {analyticsData.statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-green-600">bar_chart</span>
                Category Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#10b77f" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Severity Levels */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-red-600">priority_high</span>
                Severity Levels
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.severityData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" />
                  <Tooltip />
                  <Bar dataKey="value">
                    {analyticsData.severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Issue Card Component
function IssueCard({ issue, isSelected, onToggleSelect, onUpdateStatus }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [updateText, setUpdateText] = useState('')
  const [newStatus, setNewStatus] = useState(issue.status)
  const [proofImage, setProofImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [adminResponse, setAdminResponse] = useState('')

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('Image size should be less than 5MB')
        return
      }
      setProofImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const uploadProofImage = async () => {
    if (!proofImage) return null

    try {
      const fileExt = proofImage.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `resolution-proofs/${fileName}`

      const { data, error } = await supabase.storage
        .from('issue-images')
        .upload(filePath, proofImage)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('issue-images')
        .getPublicUrl(filePath)

      return publicUrl
    } catch (error) {
      console.error('Error uploading proof image:', error)
      throw error
    }
  }

  const categoryIcons = {
    waste: 'delete',
    water: 'water_drop',
    air: 'air',
    transport: 'directions_bus',
    energy: 'bolt'
  }

  const statusColors = {
    reported: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    acknowledged: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    in_progress: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    resolved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
  }

  const severityColors = {
    low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    urgent: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  }

  async function handleUpdate() {
    if (newStatus === issue.status && !updateText && !proofImage) {
      alert('Please change the status, add an update message, or upload a proof image')
      return
    }

    if (newStatus === 'resolved' && !proofImage) {
      alert('Please upload a proof image when marking issue as resolved')
      return
    }

    try {
      setIsUploading(true)
      let proofUrl = null

      // Upload proof image if provided
      if (proofImage) {
        proofUrl = await uploadProofImage()
      }

      // Call the update function with additional resolution data
      await onUpdateStatus(issue.id, newStatus, updateText, {
        resolution_proof_url: proofUrl,
        admin_response: adminResponse
      })

      // Reset form
      setUpdateText('')
      setAdminResponse('')
      setProofImage(null)
      setImagePreview(null)
      setIsExpanded(false)
    } catch (error) {
      console.error('Error updating issue:', error)
      alert('Failed to update issue. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className={`border rounded-lg p-4 transition-all ${
      isSelected 
        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10' 
        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
    }`}>
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggleSelect}
          className="mt-1 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
        />

        {/* Issue Content */}
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-gray-600 dark:text-gray-400">
                  {categoryIcons[issue.category]}
                </span>
                <h4 className="font-semibold text-gray-900 dark:text-white">{issue.title}</h4>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                {issue.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[issue.status]}`}>
                  {issue.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${severityColors[issue.severity]}`}>
                  {issue.severity.toUpperCase()}
                </span>
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                  {issue.category.toUpperCase()}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">confirmation_number</span>
                  {issue.complaint_id}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  {new Date(issue.created_at).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">thumb_up</span>
                  {issue.upvotes} upvotes
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              {isExpanded ? 'Close' : 'Update'}
            </button>
          </div>

          {/* Update Form */}
          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Update Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="reported">Reported</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Update Message (Optional)
                </label>
                <textarea
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="Add details about this update..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                  rows="3"
                />
              </div>

              {/* Resolution Proof Upload - Only show when status is resolved */}
              {newStatus === 'resolved' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Resolution Proof Image <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    {imagePreview && (
                      <div className="mt-3">
                        <img 
                          src={imagePreview} 
                          alt="Proof preview" 
                          className="max-h-48 rounded-lg border border-gray-300 dark:border-gray-600 object-cover"
                        />
                      </div>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Upload an image showing proof of resolution (max 5MB)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Public Response to Citizen
                    </label>
                    <textarea
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      placeholder="This message will be visible to the citizen..."
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                      rows="3"
                    />
                  </div>
                </>
              )}

              <button
                onClick={handleUpdate}
                disabled={isUploading}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-xl">refresh</span>
                    Uploading...
                  </>
                ) : (
                  'Save Update'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
