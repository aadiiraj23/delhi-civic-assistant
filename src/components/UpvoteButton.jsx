import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function UpvoteButton({ issueId, initialUpvotes = 0 }) {
  const [upvotes, setUpvotes] = useState(initialUpvotes)
  const [hasUpvoted, setHasUpvoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    fetchUser()
    checkIfUpvoted()
    
    // Real-time subscription for upvote changes
    const subscription = supabase
      .channel(`upvotes_${issueId}`)
      .on('postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'issues',
          filter: `id=eq.${issueId}`
        },
        (payload) => {
          setUpvotes(payload.new.upvotes || 0)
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

  const checkIfUpvoted = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Check if user has upvoted this issue
    const storageKey = `upvoted_${issueId}_${user.id}`
    const hasVoted = localStorage.getItem(storageKey) === 'true'
    setHasUpvoted(hasVoted)
  }

  const handleUpvote = async (e) => {
    e.stopPropagation() // Prevent triggering parent click events

    if (!user) {
      alert('Please sign in to upvote issues')
      return
    }

    if (loading) return

    setLoading(true)

    try {
      if (hasUpvoted) {
        // Remove upvote
        const { error } = await supabase
          .from('issues')
          .update({ upvotes: Math.max(0, upvotes - 1) })
          .eq('id', issueId)

        if (!error) {
          setUpvotes(prev => Math.max(0, prev - 1))
          setHasUpvoted(false)
          localStorage.removeItem(`upvoted_${issueId}_${user.id}`)
        }
      } else {
        // Add upvote
        const { error } = await supabase
          .from('issues')
          .update({ upvotes: upvotes + 1 })
          .eq('id', issueId)

        if (!error) {
          setUpvotes(prev => prev + 1)
          setHasUpvoted(true)
          localStorage.setItem(`upvoted_${issueId}_${user.id}`, 'true')

          // Award 1 point to the user for upvoting
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('points')
            .eq('id', user.id)
            .single()

          if (profile) {
            await supabase
              .from('user_profiles')
              .update({ points: profile.points + 1 })
              .eq('id', user.id)
          }
        } else {
          throw error
        }
      }
    } catch (error) {
      console.error('Error updating upvote:', error)
      alert('Failed to update upvote. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleUpvote}
      disabled={loading || !user}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
        hasUpvoted
          ? 'bg-primary text-white shadow-md'
          : 'bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#4c9a80] border border-[#cfe7df] dark:border-[#1e3a30] hover:bg-primary/10'
      } ${!user ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'} ${loading ? 'opacity-70' : ''}`}
      title={!user ? 'Sign in to upvote' : hasUpvoted ? 'Remove upvote' : 'Upvote this issue'}
    >
      <span className={`material-symbols-outlined text-lg ${hasUpvoted ? 'filled' : ''}`}>
        thumb_up
      </span>
      <span>{upvotes}</span>
      {loading && (
        <div className="size-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
      )}
    </button>
  )
}
