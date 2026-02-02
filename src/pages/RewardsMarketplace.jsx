import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function RewardsMarketplace() {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [rewards, setRewards] = useState([])
  const [myVouchers, setMyVouchers] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeTab, setActiveTab] = useState('marketplace') // 'marketplace' or 'my-vouchers'
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState(null)
  const [showRedemptionModal, setShowRedemptionModal] = useState(false)
  const [redemptionResult, setRedemptionResult] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      // Get current user
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      setUser(currentUser)

      if (currentUser) {
        // Load user profile with points
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single()
        setUserProfile(profile)

        // Load user's vouchers
        const { data: vouchers } = await supabase
          .from('user_redemptions')
          .select(`
            *,
            reward:rewards(*)
          `)
          .eq('user_id', currentUser.id)
          .order('redeemed_at', { ascending: false })
        setMyVouchers(vouchers || [])
      }

      // Load active rewards
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('is_active', true)
        .or('expiry_date.is.null,expiry_date.gt.' + new Date().toISOString())
        .order('is_featured', { ascending: false })
        .order('points_required', { ascending: true })
      
      setRewards(rewardsData || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRedeem = async (reward) => {
    if (!user) {
      alert('Please login to redeem rewards')
      return
    }

    if (userProfile.points < reward.points_required) {
      alert(`You need ${reward.points_required - userProfile.points} more points to redeem this reward`)
      return
    }

    if (reward.stock_available === 0) {
      alert('This reward is out of stock')
      return
    }

    if (!confirm(`Redeem ${reward.title} for ${reward.points_required} points?`)) {
      return
    }

    setRedeeming(reward.id)
    try {
      const { data, error } = await supabase.rpc('redeem_reward', {
        p_reward_id: reward.id,
        p_user_id: user.id
      })

      if (error) throw error

      const result = typeof data === 'string' ? JSON.parse(data) : data

      if (result.success) {
        setRedemptionResult(result)
        setShowRedemptionModal(true)
        // Reload data to update points and vouchers
        loadData()
      } else {
        alert(result.error || 'Failed to redeem reward')
      }
    } catch (error) {
      console.error('Redemption error:', error)
      alert('Failed to redeem reward. Please try again.')
    } finally {
      setRedeeming(null)
    }
  }

  const getLevelInfo = (points) => {
    if (points < 100) return { level: 1, title: 'Citizen', color: 'gray', icon: 'person' }
    if (points < 500) return { level: 2, title: 'Active Citizen', color: 'blue', icon: 'star' }
    if (points < 1000) return { level: 3, title: 'Super Citizen', color: 'purple', icon: 'stars' }
    return { level: 4, title: 'Community Hero', color: 'yellow', icon: 'emoji_events' }
  }

  const getCategoryIcon = (category) => {
    const icons = {
      transport: 'directions_car',
      food: 'restaurant',
      shopping: 'shopping_bag',
      entertainment: 'movie',
      eco_products: 'eco'
    }
    return icons[category] || 'redeem'
  }

  const getCategoryColor = (category) => {
    const colors = {
      transport: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      food: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      shopping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      entertainment: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
      eco_products: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    }
    return colors[category] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
  }

  const getVoucherStatus = (voucher) => {
    if (voucher.status === 'used') return { label: 'Used', color: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' }
    if (new Date(voucher.expires_at) < new Date()) return { label: 'Expired', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' }
    return { label: 'Active', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' }
  }

  const filteredRewards = selectedCategory === 'all' 
    ? rewards 
    : rewards.filter(r => r.category === selectedCategory)

  const categories = [
    { id: 'all', label: 'All Rewards', icon: 'grid_view' },
    { id: 'transport', label: 'Transport', icon: 'directions_car' },
    { id: 'food', label: 'Food & Drinks', icon: 'restaurant' },
    { id: 'shopping', label: 'Shopping', icon: 'shopping_bag' },
    { id: 'entertainment', label: 'Entertainment', icon: 'movie' },
    { id: 'eco_products', label: 'Eco Products', icon: 'eco' }
  ]

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading marketplace...</p>
        </div>
      </main>
    )
  }

  const levelInfo = userProfile ? getLevelInfo(userProfile.points) : { level: 1, title: 'Citizen', color: 'gray', icon: 'person' }

  return (
    <main className="flex-1 flex flex-col bg-background-light dark:bg-background-dark">
      {/* Hero Section with Points Display */}
      <section className="w-full bg-gradient-to-br from-primary to-primary-dark text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Points Card */}
            <div className="flex-1 w-full">
              <h1 className="text-3xl md:text-4xl font-black mb-2">Hero Rewards Marketplace</h1>
              <p className="text-white/90 text-lg mb-6">Redeem your civic action points for exclusive green rewards and vouchers</p>
              
              {user && userProfile ? (
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-white/80 text-sm font-semibold mb-1">Your Points Balance</p>
                      <p className="text-5xl font-black">{userProfile.points.toLocaleString()}</p>
                    </div>
                    <div className="bg-white/20 rounded-full p-4">
                      <span className="material-symbols-outlined text-4xl">emoji_events</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined text-${levelInfo.color}-400`}>{levelInfo.icon}</span>
                    <span className="font-semibold">Level {levelInfo.level}: {levelInfo.title}</span>
                  </div>
                </div>
              ) : (
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                  <p className="text-lg mb-4">Login to view your points and redeem rewards</p>
                  <button 
                    onClick={() => window.location.href = '/auth'}
                    className="bg-white text-primary px-6 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors"
                  >
                    Login Now
                  </button>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 min-w-[150px]">
                <span className="material-symbols-outlined text-3xl mb-2 block">redeem</span>
                <p className="text-2xl font-black">{rewards.length}</p>
                <p className="text-white/80 text-sm">Active Rewards</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20 min-w-[150px]">
                <span className="material-symbols-outlined text-3xl mb-2 block">confirmation_number</span>
                <p className="text-2xl font-black">{myVouchers.length}</p>
                <p className="text-white/80 text-sm">My Vouchers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="w-full border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#152a24]">
        <div className="max-w-7xl mx-auto px-4 md:px-10">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`py-4 px-2 font-semibold border-b-2 transition-colors ${
                activeTab === 'marketplace'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">storefront</span>
                <span>Browse Rewards</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('my-vouchers')}
              className={`py-4 px-2 font-semibold border-b-2 transition-colors ${
                activeTab === 'my-vouchers'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-primary'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">confirmation_number</span>
                <span>My Vouchers</span>
                {myVouchers.filter(v => v.status === 'active' && new Date(v.expires_at) > new Date()).length > 0 && (
                  <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                    {myVouchers.filter(v => v.status === 'active' && new Date(v.expires_at) > new Date()).length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="flex-1 w-full">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-8">
          {activeTab === 'marketplace' ? (
            <>
              {/* Category Filter */}
              <div className="mb-8 flex flex-wrap gap-3">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-primary text-white shadow-lg'
                        : 'bg-white dark:bg-[#152a24] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              {/* Featured Rewards */}
              {selectedCategory === 'all' && rewards.filter(r => r.is_featured).length > 0 && (
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-yellow-500">star</span>
                    Featured Rewards
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rewards.filter(r => r.is_featured).map(reward => (
                      <RewardCard 
                        key={reward.id} 
                        reward={reward} 
                        userPoints={userProfile?.points || 0}
                        onRedeem={handleRedeem}
                        isRedeeming={redeeming === reward.id}
                        featured
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* All Rewards */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  {selectedCategory === 'all' ? 'All Rewards' : categories.find(c => c.id === selectedCategory)?.label}
                </h2>
                {filteredRewards.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRewards.map(reward => (
                      <RewardCard 
                        key={reward.id} 
                        reward={reward} 
                        userPoints={userProfile?.points || 0}
                        onRedeem={handleRedeem}
                        isRedeeming={redeeming === reward.id}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <span className="material-symbols-outlined text-6xl text-gray-400 mb-4">redeem</span>
                    <p className="text-gray-600 dark:text-gray-400">No rewards available in this category</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* My Vouchers Tab */
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Vouchers</h2>
              {myVouchers.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myVouchers.map(voucher => (
                    <VoucherCard key={voucher.id} voucher={voucher} getVoucherStatus={getVoucherStatus} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-[#152a24] rounded-2xl border border-gray-200 dark:border-gray-700">
                  <span className="material-symbols-outlined text-6xl text-gray-400 mb-4">confirmation_number</span>
                  <p className="text-gray-600 dark:text-gray-400 text-lg mb-2">No vouchers yet</p>
                  <p className="text-gray-500 dark:text-gray-500 mb-4">Start redeeming rewards to collect vouchers</p>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors"
                  >
                    Browse Rewards
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Redemption Success Modal */}
      {showRedemptionModal && redemptionResult && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#152a24] rounded-2xl max-w-md w-full p-8 shadow-2xl">
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900/30 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-5xl">check_circle</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Reward Redeemed!</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">Your voucher is ready to use</p>
              
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Your Voucher Code</p>
                <p className="text-3xl font-black text-primary mb-4 tracking-wider">{redemptionResult.voucher_code}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Expires: {new Date(redemptionResult.expires_at).toLocaleDateString()}
                </p>
              </div>

              <div className="text-left bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6">
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-1">Points Balance</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{redemptionResult.remaining_points} points</p>
              </div>

              <button
                onClick={() => {
                  setShowRedemptionModal(false)
                  setActiveTab('my-vouchers')
                }}
                className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors"
              >
                View My Vouchers
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// Reward Card Component
function RewardCard({ reward, userPoints, onRedeem, isRedeeming, featured }) {
  const canAfford = userPoints >= reward.points_required
  const isOutOfStock = reward.stock_available === 0

  const getCategoryIcon = (category) => {
    const icons = {
      transport: 'directions_car',
      food: 'restaurant',
      shopping: 'shopping_bag',
      entertainment: 'movie',
      eco_products: 'eco'
    }
    return icons[category] || 'redeem'
  }

  const getCategoryColor = (category) => {
    const colors = {
      transport: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      food: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      shopping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      entertainment: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
      eco_products: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    }
    return colors[category] || 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
  }

  return (
    <div className={`bg-white dark:bg-[#152a24] rounded-2xl overflow-hidden border ${
      featured ? 'border-yellow-400 shadow-lg shadow-yellow-400/20' : 'border-gray-200 dark:border-gray-700'
    } hover:shadow-xl transition-shadow`}>
      {featured && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-4 py-2 flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">star</span>
          <span className="font-bold text-sm">FEATURED</span>
        </div>
      )}
      
      {/* Partner Logo */}
      <div className="p-6 pb-4 flex items-center gap-4">
        <img 
          src={reward.partner_logo_url} 
          alt={reward.partner_name}
          className="w-16 h-16 rounded-full border-2 border-gray-200 dark:border-gray-700"
        />
        <div className="flex-1">
          <p className="text-sm text-gray-600 dark:text-gray-400">{reward.partner_name}</p>
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${getCategoryColor(reward.category)}`}>
            <span className="material-symbols-outlined text-xs">{getCategoryIcon(reward.category)}</span>
            {reward.category.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="px-6 pb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{reward.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{reward.description}</p>
        
        {/* Value & Points */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-500">Value</p>
            <p className="text-lg font-bold text-primary">{reward.discount_value}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-500">Points Required</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{reward.points_required}</p>
          </div>
        </div>

        {/* Stock Status */}
        {reward.stock_available > 0 && reward.stock_available <= 10 && (
          <p className="text-xs text-orange-600 dark:text-orange-400 mb-3">
            ⚠️ Only {reward.stock_available} left!
          </p>
        )}
        {isOutOfStock && (
          <p className="text-xs text-red-600 dark:text-red-400 mb-3">
            ❌ Out of Stock
          </p>
        )}

        {/* Redeem Button */}
        <button
          onClick={() => onRedeem(reward)}
          disabled={!canAfford || isOutOfStock || isRedeeming}
          className={`w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
            canAfford && !isOutOfStock
              ? 'bg-primary text-white hover:bg-primary-dark hover:scale-[1.02]'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-500 cursor-not-allowed'
          }`}
        >
          {isRedeeming ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Redeeming...</span>
            </>
          ) : !canAfford ? (
            <>
              <span className="material-symbols-outlined">lock</span>
              <span>Need {reward.points_required - userPoints} more points</span>
            </>
          ) : isOutOfStock ? (
            <>
              <span className="material-symbols-outlined">inventory_2</span>
              <span>Out of Stock</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined">redeem</span>
              <span>Redeem Now</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// Voucher Card Component
function VoucherCard({ voucher, getVoucherStatus }) {
  const status = getVoucherStatus(voucher)
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="bg-white dark:bg-[#152a24] rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 dark:text-white mb-1">{voucher.reward.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{voucher.reward.partner_name}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
            {status.label}
          </span>
        </div>

        {/* Voucher Code */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 mb-4">
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Voucher Code</p>
          <p className="text-xl font-black text-primary tracking-wider">{voucher.voucher_code}</p>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm mb-4">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Points Spent:</span>
            <span className="font-semibold text-gray-900 dark:text-white">{voucher.points_spent}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Redeemed:</span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {new Date(voucher.redeemed_at).toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Expires:</span>
            <span className="font-semibold text-gray-900 dark:text-white">
              {new Date(voucher.expires_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* View Terms Button */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full text-primary font-semibold text-sm flex items-center justify-center gap-1 hover:underline"
        >
          <span>{showDetails ? 'Hide' : 'View'} Terms & Conditions</span>
          <span className="material-symbols-outlined text-sm">
            {showDetails ? 'expand_less' : 'expand_more'}
          </span>
        </button>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-line">
              {voucher.reward.terms_conditions}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
