import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Leaderboard() {
  const [topUsers, setTopUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [currentUserRank, setCurrentUserRank] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('all') // all, month, week
  const navigate = useNavigate()

  useEffect(() => {
    fetchLeaderboard()
  }, [timeframe])

  const fetchLeaderboard = async () => {
    setLoading(true)
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/auth')
      return
    }

    // Fetch all user profiles ordered by points
    const { data: profiles, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('points', { ascending: false })
      .limit(100)

    if (!error && profiles) {
      setTopUsers(profiles)
      
      // Find current user's rank
      const userIndex = profiles.findIndex(p => p.id === user.id)
      if (userIndex !== -1) {
        setCurrentUserRank(userIndex + 1)
        setCurrentUser(profiles[userIndex])
      } else {
        // User not in top 100, fetch their profile
        const { data: userProfile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        
        if (userProfile) {
          setCurrentUser(userProfile)
          // Calculate rank (count users with more points)
          const { count } = await supabase
            .from('user_profiles')
            .select('*', { count: 'exact', head: true })
            .gt('points', userProfile.points)
          
          setCurrentUserRank((count || 0) + 1)
        }
      }
    }
    
    setLoading(false)
  }

  const getLevelInfo = (points) => {
    if (points < 100) return { level: 1, title: 'Citizen', color: 'gray', icon: 'person' }
    if (points < 500) return { level: 2, title: 'Active Citizen', color: 'blue', icon: 'star' }
    if (points < 1000) return { level: 3, title: 'Super Citizen', color: 'purple', icon: 'stars' }
    return { level: 4, title: 'Community Hero', color: 'yellow', icon: 'emoji_events' }
  }

  const getMedalIcon = (rank) => {
    if (rank === 1) return { icon: '🥇', color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/20' }
    if (rank === 2) return { icon: '🥈', color: 'text-gray-400', bg: 'bg-gray-100 dark:bg-gray-900/20' }
    if (rank === 3) return { icon: '🥉', color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/20' }
    return null
  }

  if (loading) {
    return (
      <main className="flex-1 bg-background-light dark:bg-background-dark py-8 px-4 md:px-10">
        <div className="max-w-6xl mx-auto text-center py-20">
          <div className="inline-block size-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[#4c9a80] mt-4 text-lg">Loading leaderboard...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-background-light dark:bg-background-dark py-8 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[#0d1b17] dark:text-white text-4xl font-black mb-2 flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-5xl">leaderboard</span>
            Community Leaderboard
          </h1>
          <p className="text-[#4c9a80] text-lg">
            Top civic champions making a difference
          </p>
        </div>

        {/* Current User Card */}
        {currentUser && (
          <div className="bg-gradient-to-br from-primary/20 to-primary/5 dark:from-primary/30 dark:to-primary/10 rounded-xl border-2 border-primary p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="size-16 rounded-full bg-primary/20 flex items-center justify-center">
                  {currentUser.avatar_url ? (
                    <img src={currentUser.avatar_url} alt="Your avatar" className="size-full rounded-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-primary text-3xl">person</span>
                  )}
                </div>
                <div>
                  <p className="text-[#0d1b17] dark:text-white font-black text-xl mb-1">Your Rank</p>
                  <p className="text-[#4c9a80] text-sm">{currentUser.full_name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[#0d1b17] dark:text-white font-black text-4xl mb-1">#{currentUserRank}</p>
                <p className="text-primary font-bold text-lg">{currentUser.points} pts</p>
                <p className="text-[#4c9a80] text-xs">{getLevelInfo(currentUser.points).title}</p>
              </div>
            </div>
          </div>
        )}

        {/* Top 3 Podium */}
        {topUsers.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {/* 2nd Place */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-6 flex flex-col items-center mt-8">
              <div className="text-5xl mb-2">🥈</div>
              <div className="size-20 rounded-full bg-gray-100 dark:bg-gray-900/20 flex items-center justify-center mb-3 border-4 border-gray-300">
                {topUsers[1].avatar_url ? (
                  <img src={topUsers[1].avatar_url} alt={topUsers[1].full_name} className="size-full rounded-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-gray-600 text-3xl">person</span>
                )}
              </div>
              <p className="text-[#0d1b17] dark:text-white font-bold text-center mb-1 truncate w-full">{topUsers[1].full_name}</p>
              <p className="text-primary font-black text-2xl">{topUsers[1].points}</p>
              <p className="text-[#4c9a80] text-xs">{getLevelInfo(topUsers[1].points).title}</p>
            </div>

            {/* 1st Place */}
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/10 rounded-xl border-2 border-yellow-400 dark:border-yellow-600 p-6 flex flex-col items-center">
              <div className="text-6xl mb-2">🥇</div>
              <div className="size-24 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center mb-3 border-4 border-yellow-400 shadow-lg">
                {topUsers[0].avatar_url ? (
                  <img src={topUsers[0].avatar_url} alt={topUsers[0].full_name} className="size-full rounded-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-yellow-600 text-4xl">emoji_events</span>
                )}
              </div>
              <p className="text-[#0d1b17] dark:text-white font-black text-lg text-center mb-1 truncate w-full">{topUsers[0].full_name}</p>
              <p className="text-yellow-600 dark:text-yellow-500 font-black text-3xl">{topUsers[0].points}</p>
              <p className="text-[#4c9a80] text-sm">{getLevelInfo(topUsers[0].points).title}</p>
            </div>

            {/* 3rd Place */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-6 flex flex-col items-center mt-8">
              <div className="text-5xl mb-2">🥉</div>
              <div className="size-20 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center mb-3 border-4 border-orange-300">
                {topUsers[2].avatar_url ? (
                  <img src={topUsers[2].avatar_url} alt={topUsers[2].full_name} className="size-full rounded-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-orange-600 text-3xl">person</span>
                )}
              </div>
              <p className="text-[#0d1b17] dark:text-white font-bold text-center mb-1 truncate w-full">{topUsers[2].full_name}</p>
              <p className="text-primary font-black text-2xl">{topUsers[2].points}</p>
              <p className="text-[#4c9a80] text-xs">{getLevelInfo(topUsers[2].points).title}</p>
            </div>
          </div>
        )}

        {/* Full Rankings List */}
        <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
          <div className="p-6 border-b border-[#cfe7df] dark:border-[#1e3a30]">
            <h2 className="text-[#0d1b17] dark:text-white text-2xl font-bold">Top 100 Citizens</h2>
          </div>

          <div className="divide-y divide-[#cfe7df] dark:divide-[#1e3a30]">
            {topUsers.map((user, index) => {
              const rank = index + 1
              const levelInfo = getLevelInfo(user.points)
              const medal = getMedalIcon(rank)
              const isCurrentUser = currentUser?.id === user.id

              return (
                <div
                  key={user.id}
                  className={`p-4 hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31]/30 transition-colors ${
                    isCurrentUser ? 'bg-primary/5 dark:bg-primary/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="w-16 text-center">
                      {medal ? (
                        <div className={`${medal.bg} size-12 rounded-full flex items-center justify-center text-2xl mx-auto`}>
                          {medal.icon}
                        </div>
                      ) : (
                        <p className="text-[#0d1b17] dark:text-white font-black text-xl">#{rank}</p>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="size-14 rounded-full bg-[#f8fcfa] dark:bg-[#1e3a31] flex items-center justify-center overflow-hidden">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.full_name} className="size-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-[#4c9a80]">person</span>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-[#0d1b17] dark:text-white font-bold text-lg truncate">
                          {user.full_name}
                          {isCurrentUser && <span className="text-primary text-sm ml-2">(You)</span>}
                        </p>
                        {user.login_streak >= 3 && (
                          <span className="text-orange-600" title={`${user.login_streak} day streak`}>
                            🔥
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[#4c9a80]">
                        <span className="flex items-center gap-1">
                          <span className={`material-symbols-outlined text-${levelInfo.color}-600 text-sm`}>
                            {levelInfo.icon}
                          </span>
                          {levelInfo.title}
                        </span>
                        <span>Level {levelInfo.level}</span>
                      </div>
                    </div>

                    {/* Points */}
                    <div className="text-right">
                      <p className="text-[#0d1b17] dark:text-white font-black text-2xl">{user.points}</p>
                      <p className="text-[#4c9a80] text-xs">points</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Empty State */}
        {topUsers.length === 0 && (
          <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-12 text-center">
            <span className="material-symbols-outlined text-[#4c9a80] text-6xl mb-4">emoji_events</span>
            <p className="text-[#0d1b17] dark:text-white text-xl font-bold mb-2">No rankings yet</p>
            <p className="text-[#4c9a80] mb-6">Be the first to report an issue and climb the leaderboard!</p>
            <button
              onClick={() => navigate('/report')}
              className="bg-primary text-white px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors"
            >
              Report Your First Issue
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
