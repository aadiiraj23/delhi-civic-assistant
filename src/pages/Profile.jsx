import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showPointSystem, setShowPointSystem] = useState(false)
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolvedIssues: 0,
    activeIssues: 0,
    points: 0
  })
  
  const [formData, setFormData] = useState({
    full_name: '',
    bio: ''
  })
  
  const navigate = useNavigate()

  useEffect(() => {
    fetchUserProfile()
    fetchUserStats()
  }, [])

  const fetchUserProfile = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      navigate('/auth')
      return
    }
    
    setUser(user)

    // Fetch user profile
    const { data: profileData, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileData) {
      setProfile(profileData)
      setFormData({
        full_name: profileData.full_name || '',
        bio: profileData.bio || ''
      })
    } else if (error && error.code === 'PGRST116') {
      // Profile doesn't exist, create it
      const { data: newProfile } = await supabase
        .from('user_profiles')
        .insert([{
          id: user.id,
          full_name: user.email?.split('@')[0] || 'User',
          bio: '',
          points: 0,
          level: 1
        }])
        .select()
        .single()
      
      if (newProfile) {
        setProfile(newProfile)
        setFormData({
          full_name: newProfile.full_name,
          bio: newProfile.bio || ''
        })
      }
    }
    
    setLoading(false)
  }

  const fetchUserStats = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: issues } = await supabase
      .from('issues')
      .select('status, severity, created_at')
      .eq('user_id', user.id)

    if (issues) {
      const totalIssues = issues.length
      const resolvedIssues = issues.filter(i => i.status === 'resolved').length
      const activeIssues = issues.filter(i => ['reported', 'acknowledged', 'in_progress'].includes(i.status)).length
      
      // Calculate points with severity-based system
      let points = 0
      
      issues.forEach(issue => {
        // Base points for reporting (severity-based)
        const severityPoints = {
          low: 10,
          medium: 15,
          high: 20,
          urgent: 30
        }
        points += severityPoints[issue.severity] || 10
        
        // Resolution bonus (severity-based)
        if (issue.status === 'resolved') {
          const resolutionBonus = {
            low: 40,
            medium: 60,
            high: 80,
            urgent: 100
          }
          points += resolutionBonus[issue.severity] || 50
        }
      })
      
      // Streak multiplier (check login streak)
      if (profile?.login_streak >= 7) {
        points = Math.floor(points * 1.5) // 50% bonus for 7+ day streak
      } else if (profile?.login_streak >= 3) {
        points = Math.floor(points * 1.2) // 20% bonus for 3+ day streak
      }
      
      setStats({ totalIssues, resolvedIssues, activeIssues, points })
      
      // Update points in profile
      await supabase
        .from('user_profiles')
        .update({ points })
        .eq('id', user.id)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be less than 2MB')
      return
    }

    setUploading(true)

    try {
      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)

      if (updateError) throw updateError

      // Refresh profile
      fetchUserProfile()
      alert('Avatar updated successfully!')
    } catch (error) {
      console.error('Avatar upload error:', error)
      alert('Failed to upload avatar. Make sure the "avatars" storage bucket exists in Supabase.')
    }

    setUploading(false)
  }

  const handleSaveProfile = async () => {
    if (!formData.full_name.trim()) {
      alert('Name cannot be empty')
      return
    }

    const { error } = await supabase
      .from('user_profiles')
      .update({
        full_name: formData.full_name,
        bio: formData.bio
      })
      .eq('id', user.id)

    if (error) {
      alert('Failed to update profile')
      console.error(error)
    } else {
      alert('Profile updated successfully!')
      setEditing(false)
      fetchUserProfile()
    }
  }

  const getLevelInfo = (points) => {
    if (points < 100) return { level: 1, title: 'Citizen', color: 'gray', progress: points, nextLevel: 100 }
    if (points < 500) return { level: 2, title: 'Active Citizen', color: 'blue', progress: points - 100, nextLevel: 400 }
    if (points < 1000) return { level: 3, title: 'Super Citizen', color: 'purple', progress: points - 500, nextLevel: 500 }
    return { level: 4, title: 'Community Hero', color: 'yellow', progress: 0, nextLevel: 0 }
  }

  const getAchievements = () => {
    const achievements = []
    
    // Reporting achievements
    if (stats.totalIssues >= 1) {
      achievements.push({ icon: 'flag', title: 'First Report', description: 'Reported your first issue', color: 'blue' })
    }
    if (stats.totalIssues >= 5) {
      achievements.push({ icon: 'workspace_premium', title: 'Reporter', description: 'Reported 5+ issues', color: 'purple' })
    }
    if (stats.totalIssues >= 10) {
      achievements.push({ icon: 'military_tech', title: 'Active Reporter', description: 'Reported 10+ issues', color: 'orange' })
    }
    if (stats.totalIssues >= 25) {
      achievements.push({ icon: 'trending_up', title: 'Super Reporter', description: 'Reported 25+ issues', color: 'orange' })
    }
    
    // Resolution achievements
    if (stats.resolvedIssues >= 1) {
      achievements.push({ icon: 'check_circle', title: 'Problem Solver', description: 'First issue resolved', color: 'green' })
    }
    if (stats.resolvedIssues >= 5) {
      achievements.push({ icon: 'verified', title: 'Impact Maker', description: '5+ issues resolved', color: 'green' })
    }
    if (stats.resolvedIssues >= 10) {
      achievements.push({ icon: 'task_alt', title: 'Change Agent', description: '10+ issues resolved', color: 'green' })
    }
    
    // Point achievements
    if (stats.points >= 100) {
      achievements.push({ icon: 'star', title: 'Rising Star', description: 'Earned 100+ points', color: 'yellow' })
    }
    if (stats.points >= 500) {
      achievements.push({ icon: 'stars', title: 'Point Master', description: 'Earned 500+ points', color: 'yellow' })
    }
    if (stats.points >= 1000) {
      achievements.push({ icon: 'auto_awesome', title: 'Elite Citizen', description: 'Earned 1000+ points', color: 'yellow' })
    }
    
    // Streak achievements
    if (profile?.login_streak >= 3) {
      achievements.push({ icon: 'local_fire_department', title: 'On Fire', description: '3+ day login streak', color: 'orange' })
    }
    if (profile?.login_streak >= 7) {
      achievements.push({ icon: 'whatshot', title: 'Dedicated', description: '7+ day login streak', color: 'red' })
    }
    if (profile?.login_streak >= 30) {
      achievements.push({ icon: 'celebration', title: 'Unstoppable', description: '30+ day login streak', color: 'purple' })
    }
    
    return achievements
  }

  const levelInfo = getLevelInfo(stats.points)
  const achievements = getAchievements()

  if (loading) {
    return (
      <main className="flex-1 bg-background-light dark:bg-background-dark py-8 px-4 md:px-10">
        <div className="max-w-6xl mx-auto text-center py-20">
          <div className="inline-block size-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[#4c9a80] mt-4 text-lg">Loading profile...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-background-light dark:bg-background-dark py-8 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-[#0d1b17] dark:text-white text-4xl font-black mb-2">
            Your Profile
          </h1>
          <p className="text-[#4c9a80] text-lg">
            Manage your account and track your civic impact
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Info Card */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
              <div className="p-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center mb-6">
                  <div className="relative group">
                    <div className="size-32 rounded-full bg-gradient-to-br from-primary to-[#0d9488] flex items-center justify-center text-white text-4xl font-black overflow-hidden">
                      {profile?.avatar_url ? (
                        <img src={profile.avatar_url} alt="Avatar" className="size-full object-cover" />
                      ) : (
                        profile?.full_name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    
                    {/* Upload Button Overlay */}
                    <label className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                      <span className="material-symbols-outlined text-white text-3xl">
                        {uploading ? 'hourglass_empty' : 'photo_camera'}
                      </span>
                    </label>
                  </div>
                  
                  <p className="text-xs text-[#4c9a80] mt-2">Click to change avatar</p>
                </div>

                {/* Name & Email */}
                {editing ? (
                  <div className="space-y-4 mb-4">
                    <div>
                      <label className="text-[#0d1b17] dark:text-white text-sm font-bold mb-2 block">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#1e3a30] bg-white dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[#0d1b17] dark:text-white text-sm font-bold mb-2 block">
                        Bio
                      </label>
                      <textarea
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        rows={3}
                        placeholder="Tell us about yourself..."
                        className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#1e3a30] bg-white dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={handleSaveProfile}
                        className="flex-1 bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditing(false)
                          setFormData({
                            full_name: profile?.full_name || '',
                            bio: profile?.bio || ''
                          })
                        }}
                        className="flex-1 bg-[#f8fcfa] dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white px-4 py-2 rounded-lg font-bold hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f] transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-[#0d1b17] dark:text-white text-2xl font-black text-center mb-2">
                      {profile?.full_name || 'User'}
                    </h2>
                    <p className="text-[#4c9a80] text-sm text-center mb-4">{user?.email}</p>
                    
                    {profile?.bio && (
                      <p className="text-[#0d1b17] dark:text-white text-sm text-center mb-4 px-2">
                        {profile.bio}
                      </p>
                    )}
                    
                    <button
                      onClick={() => setEditing(true)}
                      className="w-full bg-[#f8fcfa] dark:bg-[#1e3a31] text-primary px-4 py-2 rounded-lg font-bold hover:bg-[#e7f3ef] dark:hover:bg-[#2a4d3f] transition-colors flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">edit</span>
                      Edit Profile
                    </button>
                  </>
                )}
              </div>

              {/* Level Progress */}
              <div className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 p-6 border-t border-[#cfe7df] dark:border-[#1e3a30]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined text-${levelInfo.color}-600 text-2xl`}>
                      {levelInfo.level === 4 ? 'emoji_events' : 'stars'}
                    </span>
                    <div>
                      <p className="text-[#0d1b17] dark:text-white font-bold">Level {levelInfo.level}</p>
                      <p className="text-xs text-[#4c9a80]">{levelInfo.title}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[#0d1b17] dark:text-white font-black text-2xl">{stats.points}</p>
                    <p className="text-xs text-[#4c9a80]">Points</p>
                  </div>
                </div>
                
                {levelInfo.nextLevel > 0 && (
                  <>
                    <div className="h-2 bg-[#e7f3ef] dark:bg-[#1e3a31] rounded-full overflow-hidden mb-2">
                      <div
                        className={`h-full bg-${levelInfo.color}-500 transition-all duration-500`}
                        style={{ width: `${(levelInfo.progress / levelInfo.nextLevel) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-[#4c9a80] text-center">
                      {levelInfo.nextLevel - levelInfo.progress} points to Level {levelInfo.level + 1}
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-6">
              <h3 className="text-[#0d1b17] dark:text-white text-lg font-bold mb-4">Statistics</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-blue-600">description</span>
                    </div>
                    <span className="text-[#0d1b17] dark:text-white font-medium">Total Reports</span>
                  </div>
                  <span className="text-[#0d1b17] dark:text-white font-black text-xl">{stats.totalIssues}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-green-600">check_circle</span>
                    </div>
                    <span className="text-[#0d1b17] dark:text-white font-medium">Resolved</span>
                  </div>
                  <span className="text-[#0d1b17] dark:text-white font-black text-xl">{stats.resolvedIssues}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-orange-600">pending</span>
                    </div>
                    <span className="text-[#0d1b17] dark:text-white font-medium">Active</span>
                  </div>
                  <span className="text-[#0d1b17] dark:text-white font-black text-xl">{stats.activeIssues}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Achievements & Activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Achievements */}
            <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
              <div className="p-6 border-b border-[#cfe7df] dark:border-[#1e3a30]">
                <h3 className="text-[#0d1b17] dark:text-white text-xl font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">emoji_events</span>
                  Achievements
                </h3>
              </div>
              
              <div className="p-6">
                {achievements.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-[#4c9a80] text-6xl mb-4">lock</span>
                    <p className="text-[#4c9a80] text-lg mb-2">No achievements yet</p>
                    <p className="text-[#4c9a80] text-sm">Start reporting issues to unlock badges!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements.map((achievement, index) => (
                      <div
                        key={index}
                        className={`bg-${achievement.color}-50 dark:bg-${achievement.color}-900/10 border-2 border-${achievement.color}-200 dark:border-${achievement.color}-800 rounded-xl p-4 flex items-start gap-4`}
                      >
                        <div className={`size-14 rounded-lg bg-${achievement.color}-100 dark:bg-${achievement.color}-900/30 flex items-center justify-center flex-shrink-0`}>
                          <span className={`material-symbols-outlined text-${achievement.color}-600 text-3xl`}>
                            {achievement.icon}
                          </span>
                        </div>
                        <div>
                          <p className="text-[#0d1b17] dark:text-white font-bold text-lg mb-1">
                            {achievement.title}
                          </p>
                          <p className="text-[#4c9a80] text-sm">{achievement.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* How to Earn Points */}
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/5 rounded-xl border border-primary/30 overflow-hidden">
              <button
                onClick={() => setShowPointSystem(!showPointSystem)}
                className="w-full p-6 flex items-center justify-between hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-2xl">info</span>
                  <h3 className="text-[#0d1b17] dark:text-white text-xl font-bold">How to Earn Points</h3>
                </div>
                <span className={`material-symbols-outlined text-primary text-2xl transition-transform ${
                  showPointSystem ? 'rotate-180' : ''
                }`}>
                  expand_more
                </span>
              </button>
              
              {showPointSystem && (
                <div className="px-6 pb-6 space-y-4">
                <div>
                  <p className="text-[#0d1b17] dark:text-white font-bold mb-2 text-sm">📝 Report Issues (Severity-based):</p>
                  <div className="space-y-2 ml-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-green-600 font-bold">+10</span>
                      <p className="text-[#4c9a80]">Low priority</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+15</span>
                      <p className="text-[#4c9a80]">Medium priority</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-orange-600 font-bold">+20</span>
                      <p className="text-[#4c9a80]">High priority</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-red-600 font-bold">+30</span>
                      <p className="text-[#4c9a80]">Urgent priority</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <p className="text-[#0d1b17] dark:text-white font-bold mb-2 text-sm">✅ Resolution Bonus:</p>
                  <div className="space-y-2 ml-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-green-600 font-bold">+40</span>
                      <p className="text-[#4c9a80]">Low priority resolved</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+60</span>
                      <p className="text-[#4c9a80]">Medium priority resolved</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-orange-600 font-bold">+80</span>
                      <p className="text-[#4c9a80]">High priority resolved</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-red-600 font-bold">+100</span>
                      <p className="text-[#4c9a80]">Urgent priority resolved</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-orange-50 dark:bg-orange-900/10 rounded-lg p-3 border border-orange-200 dark:border-orange-800">
                  <p className="text-[#0d1b17] dark:text-white font-bold mb-2 text-sm flex items-center gap-2">
                    <span className="material-symbols-outlined text-orange-600">local_fire_department</span>
                    Streak Multipliers:
                  </p>
                  <div className="space-y-1 ml-4 text-sm">
                    <p className="text-[#4c9a80]">🔥 3+ days: <span className="font-bold text-orange-600">+20% bonus</span></p>
                    <p className="text-[#4c9a80]">🔥🔥 7+ days: <span className="font-bold text-red-600">+50% bonus</span></p>
                  </div>
                </div>
              
              <div className="mt-6 p-4 bg-white dark:bg-[#0a1511] rounded-lg border border-[#cfe7df] dark:border-[#1e3a30]">
                <p className="text-[#0d1b17] dark:text-white font-bold mb-2">Level Milestones:</p>
                <div className="space-y-1 text-sm">
                  <p className="text-[#4c9a80]">🌟 Level 1: Citizen (0-99 pts)</p>
                  <p className="text-[#4c9a80]">💙 Level 2: Active Citizen (100-499 pts)</p>
                  <p className="text-[#4c9a80]">💜 Level 3: Super Citizen (500-999 pts)</p>
                  <p className="text-[#4c9a80]">🏆 Level 4: Community Hero (1000+ pts)</p>
                </div>
              </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
