import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function CommentSection({ issueId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState(null)
  const [userProfiles, setUserProfiles] = useState({})

  useEffect(() => {
    fetchUser()
    fetchComments()

    // Real-time subscription for new comments
    const subscription = supabase
      .channel(`comments_${issueId}`)
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comments',
          filter: `issue_id=eq.${issueId}`
        },
        () => {
          fetchComments()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [issueId])

  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const fetchComments = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('issue_id', issueId)
      .order('created_at', { ascending: true })

    if (!error && data) {
      setComments(data)
      
      // Fetch user profiles for all commenters
      const userIds = [...new Set(data.map(c => c.user_id))]
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('id, full_name, avatar_url')
        .in('id', userIds)

      if (profiles) {
        const profileMap = {}
        profiles.forEach(p => {
          profileMap[p.id] = p
        })
        setUserProfiles(profileMap)
      }
    }
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)

    const { error } = await supabase
      .from('comments')
      .insert([{
        issue_id: issueId,
        user_id: user.id,
        comment: newComment.trim()
      }])

    if (!error) {
      setNewComment('')
      fetchComments()
      
      // Award 5 points for commenting (update user profile)
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('points')
        .eq('id', user.id)
        .single()

      if (profile) {
        await supabase
          .from('user_profiles')
          .update({ points: profile.points + 5 })
          .eq('id', user.id)
      }
    } else {
      alert('Failed to post comment. Please try again.')
    }

    setSubmitting(false)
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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-primary">forum</span>
        <h4 className="text-[#0d1b17] dark:text-white font-bold text-lg">
          Comments ({comments.length})
        </h4>
      </div>

      {/* Comment Form */}
      {user && (
        <form onSubmit={handleSubmit} className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30]">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment... (earn 5 points!)"
            className="w-full bg-white dark:bg-[#0a1511] border border-[#cfe7df] dark:border-[#1e3a30] rounded-lg p-3 text-[#0d1b17] dark:text-white placeholder:text-[#4c9a80] focus:ring-2 focus:ring-primary focus:border-primary resize-none"
            rows="3"
            disabled={submitting}
          />
          <div className="flex justify-between items-center mt-3">
            <p className="text-xs text-[#4c9a80]">
              <span className="material-symbols-outlined text-xs align-middle">info</span> Be respectful and constructive
            </p>
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Posting...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">send</span>
                  Post Comment
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {!user && (
        <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-4 border border-[#cfe7df] dark:border-[#1e3a30] text-center">
          <p className="text-[#4c9a80]">Please sign in to comment</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block size-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[#4c9a80] mt-2 text-sm">Loading comments...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">chat_bubble_outline</span>
            <p className="text-[#4c9a80]">No comments yet. Be the first to comment!</p>
          </div>
        ) : (
          comments.map((comment) => {
            const profile = userProfiles[comment.user_id]
            const isCurrentUser = user?.id === comment.user_id

            return (
              <div
                key={comment.id}
                className={`bg-white dark:bg-[#0a1511] rounded-xl p-4 border ${
                  isCurrentUser 
                    ? 'border-primary/50 bg-primary/5 dark:bg-primary/5' 
                    : 'border-[#cfe7df] dark:border-[#1e3a30]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="size-10 rounded-full bg-[#f8fcfa] dark:bg-[#1e3a31] flex items-center justify-center overflow-hidden flex-shrink-0">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt={profile.full_name} className="size-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-[#4c9a80]">person</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-[#0d1b17] dark:text-white font-bold text-sm">
                        {profile?.full_name || 'User'}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs text-primary font-normal">(You)</span>
                        )}
                      </p>
                      <span className="text-[#4c9a80] text-xs">•</span>
                      <p className="text-[#4c9a80] text-xs">{getTimeElapsed(comment.created_at)}</p>
                    </div>
                    <p className="text-[#0d1b17] dark:text-white text-sm leading-relaxed break-words">
                      {comment.comment}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
