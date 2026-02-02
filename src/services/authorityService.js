import { supabase } from '../lib/supabaseClient'

/**
 * Fetch all issues for authority dashboard
 * In production, this should filter by jurisdiction
 */
export async function fetchAllIssues() {
  try {
    const { data, error } = await supabase
      .from('issues')
      .select('*, profiles(name, email)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error fetching issues:', error)
    return { data: null, error }
  }
}

/**
 * Fetch issues by jurisdiction/category
 * For authorities with specific domains (e.g., Delhi Jal Board only sees water issues)
 */
export async function fetchIssuesByJurisdiction(categories = []) {
  try {
    let query = supabase
      .from('issues')
      .select('*, profiles(name, email)')
      .order('created_at', { ascending: false })

    if (categories.length > 0) {
      query = query.in('category', categories)
    }

    const { data, error } = await query

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error fetching issues by jurisdiction:', error)
    return { data: null, error }
  }
}

/**
 * Update issue status
 */
export async function updateIssueStatus(issueId, newStatus, userId, updateText = '') {
  try {
    // Update the issue status
    const { error: updateError } = await supabase
      .from('issues')
      .update({ 
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', issueId)

    if (updateError) throw updateError

    // Create an issue update record
    const { error: insertError } = await supabase
      .from('issue_updates')
      .insert({
        issue_id: issueId,
        status: newStatus,
        update_text: updateText || `Status changed to ${newStatus}`,
        updated_by: userId
      })

    if (insertError) throw insertError

    return { success: true, error: null }
  } catch (error) {
    console.error('Error updating issue status:', error)
    return { success: false, error }
  }
}

/**
 * Bulk update issue statuses
 */
export async function bulkUpdateIssueStatus(issueIds, newStatus, userId, updateText = '') {
  try {
    const updatePromises = issueIds.map(issueId =>
      updateIssueStatus(issueId, newStatus, userId, updateText)
    )

    const results = await Promise.allSettled(updatePromises)
    
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length
    const failCount = results.filter(r => r.status === 'rejected' || !r.value.success).length

    return {
      success: true,
      successCount,
      failCount,
      error: null
    }
  } catch (error) {
    console.error('Error with bulk update:', error)
    return { success: false, successCount: 0, failCount: issueIds.length, error }
  }
}

/**
 * Get issue updates history
 */
export async function getIssueUpdates(issueId) {
  try {
    const { data, error } = await supabase
      .from('issue_updates')
      .select('*, profiles(name, email)')
      .eq('issue_id', issueId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error fetching issue updates:', error)
    return { data: null, error }
  }
}

/**
 * Get analytics data for authority dashboard
 */
export async function getAnalyticsData() {
  try {
    const { data: issues, error } = await supabase
      .from('issues')
      .select('id, category, status, severity, created_at')

    if (error) throw error

    // Calculate statistics
    const stats = {
      total: issues.length,
      byStatus: {
        reported: issues.filter(i => i.status === 'reported').length,
        acknowledged: issues.filter(i => i.status === 'acknowledged').length,
        in_progress: issues.filter(i => i.status === 'in_progress').length,
        resolved: issues.filter(i => i.status === 'resolved').length
      },
      byCategory: {
        waste: issues.filter(i => i.category === 'waste').length,
        water: issues.filter(i => i.category === 'water').length,
        air: issues.filter(i => i.category === 'air').length,
        transport: issues.filter(i => i.category === 'transport').length,
        energy: issues.filter(i => i.category === 'energy').length
      },
      bySeverity: {
        low: issues.filter(i => i.severity === 'low').length,
        medium: issues.filter(i => i.severity === 'medium').length,
        high: issues.filter(i => i.severity === 'high').length,
        urgent: issues.filter(i => i.severity === 'urgent').length
      },
      resolutionRate: issues.length > 0 
        ? ((issues.filter(i => i.status === 'resolved').length / issues.length) * 100).toFixed(1)
        : 0
    }

    return { data: stats, error: null }
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return { data: null, error }
  }
}

/**
 * Search issues by complaint ID or keywords
 */
export async function searchIssues(searchTerm) {
  try {
    const { data, error } = await supabase
      .from('issues')
      .select('*, profiles(name, email)')
      .or(`complaint_id.ilike.%${searchTerm}%,title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error searching issues:', error)
    return { data: null, error }
  }
}

/**
 * Get issues requiring urgent attention
 */
export async function getUrgentIssues() {
  try {
    const { data, error } = await supabase
      .from('issues')
      .select('*, profiles(name, email)')
      .eq('severity', 'urgent')
      .neq('status', 'resolved')
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error fetching urgent issues:', error)
    return { data: null, error }
  }
}

/**
 * Subscribe to real-time issue updates
 */
export function subscribeToIssues(callback) {
  const subscription = supabase
    .channel('authority-issues')
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'issues' },
      callback
    )
    .subscribe()

  return subscription
}

/**
 * Export issues data as CSV
 */
export async function exportIssuesToCSV() {
  try {
    const { data: issues, error } = await supabase
      .from('issues')
      .select('*, profiles(name, email)')
      .order('created_at', { ascending: false })

    if (error) throw error

    // Convert to CSV format
    const headers = [
      'Complaint ID',
      'Title',
      'Category',
      'Severity',
      'Status',
      'Reporter Name',
      'Reporter Email',
      'Location',
      'Upvotes',
      'Created At',
      'Updated At'
    ]

    const rows = issues.map(issue => [
      issue.complaint_id,
      `"${issue.title.replace(/"/g, '""')}"`,
      issue.category,
      issue.severity,
      issue.status,
      issue.profiles?.name || 'N/A',
      issue.profiles?.email || 'N/A',
      `"${issue.location_address || 'N/A'}"`,
      issue.upvotes,
      new Date(issue.created_at).toLocaleString(),
      new Date(issue.updated_at).toLocaleString()
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    
    link.setAttribute('href', url)
    link.setAttribute('download', `issues_export_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    return { success: true, error: null }
  } catch (error) {
    console.error('Error exporting issues:', error)
    return { success: false, error }
  }
}

/**
 * Assign issue to specific authority/team member
 */
export async function assignIssue(issueId, assignedToUserId) {
  try {
    const { error } = await supabase
      .from('issues')
      .update({ 
        assigned_to: assignedToUserId,
        updated_at: new Date().toISOString()
      })
      .eq('id', issueId)

    if (error) throw error
    return { success: true, error: null }
  } catch (error) {
    console.error('Error assigning issue:', error)
    return { success: false, error }
  }
}

/**
 * Get response time statistics
 */
export async function getResponseTimeStats() {
  try {
    const { data: updates, error } = await supabase
      .from('issue_updates')
      .select('created_at, issue_id, issues(created_at, status)')
      .eq('issues.status', 'acknowledged')
      .limit(100)

    if (error) throw error

    // Calculate average response time
    const responseTimes = updates.map(update => {
      const issueCreated = new Date(update.issues.created_at)
      const firstResponse = new Date(update.created_at)
      return (firstResponse - issueCreated) / (1000 * 60 * 60) // hours
    })

    const avgResponseTime = responseTimes.length > 0
      ? (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1)
      : 0

    return { data: { avgResponseTime, unit: 'hours' }, error: null }
  } catch (error) {
    console.error('Error calculating response time:', error)
    return { data: null, error }
  }
}
