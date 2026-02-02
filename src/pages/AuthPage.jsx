import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function AuthPage() {
  const [mode, setMode] = useState('signin') // 'signin' or 'signup'
  const [userType, setUserType] = useState(null) // 'citizen' or 'authority' (only for signup)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleSignUp = async () => {
    if (!userType) {
      setMessage('❌ Please select account type (Citizen or Authority)')
      return
    }
    
    setLoading(true)
    setMessage('')
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          user_type: userType // Store user type in metadata
        }
      }
    })
    setLoading(false)
    if (error) {
      setMessage(error.message)
    } else {
      // Check if email confirmation is required
      if (data?.user && !data?.session) {
        setMessage('✅ Sign-up successful! Please check your email to confirm your account. (If email confirmation is disabled in Supabase, try signing in directly)')
      } else if (data?.session) {
        setMessage('✅ Account created successfully! Redirecting...')
        const redirectPath = userType === 'authority' ? '/authority' : '/dashboard'
        setTimeout(() => navigate(redirectPath), 1500)
      }
    }
  }

  const handleSignIn = async () => {
    setLoading(true)
    setMessage('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      if (error.message.includes('Email not confirmed')) {
        setMessage('❌ Email not confirmed. Please check your inbox or disable email confirmation in Supabase Settings > Authentication.')
      } else {
        setMessage('❌ ' + error.message)
      }
    } else {
      // Read user type from metadata and redirect accordingly
      const storedUserType = data.user?.user_metadata?.user_type
      
      // Handle legacy accounts (created before user_type was implemented)
      if (!storedUserType) {
        // Default to citizen for legacy accounts
        console.log('Legacy account detected, defaulting to citizen')
        
        // Update user metadata to include user_type
        await supabase.auth.updateUser({
          data: { user_type: 'citizen' }
        })
        
        setMessage('✅ Signed in successfully! Redirecting...')
        setTimeout(() => navigate('/dashboard'), 1000)
        return
      }
      
      setMessage('✅ Signed in successfully! Redirecting...')
      const redirectPath = storedUserType === 'authority' ? '/authority' : '/dashboard'
      setTimeout(() => navigate(redirectPath), 1000)
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center bg-background-light dark:bg-background-dark py-12 px-4">
      <div className="max-w-md w-full">
        {/* Sign In Form */}
        {mode === 'signin' ? (
          <div className="bg-white dark:bg-[#1e3a31] rounded-2xl shadow-xl p-8 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="text-center mb-8">
              <div className="inline-block size-16 text-primary mb-4">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.8261 17.4264C16.7203 18.1174 20.2244 18.5217 24 18.5217C27.7756 18.5217 31.2797 18.1174 34.1739 17.4264C36.9144 16.7722 39.9967 15.2331 41.3563 14.1648L24.8486 40.6391C24.4571 41.267 23.5429 41.267 23.1514 40.6391L6.64374 14.1648C8.00331 15.2331 11.0856 16.7722 13.8261 17.4264Z" fill="currentColor"></path>
                </svg>
              </div>
              <h2 className="text-[#0d1b17] dark:text-white text-2xl font-black mb-2">Welcome Back</h2>
              <p className="text-[#4c9a80] text-sm">Sign in to your account</p>
            </div>

            {message && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${
                message.includes('successful') 
                  ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800' 
                  : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
              }`}>
                {message}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[#0d1b17] dark:text-white text-sm font-semibold mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-[#0d1b17] dark:text-white text-sm font-semibold mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="••••••••"
                  onKeyDown={(e) => e.key === 'Enter' && handleSignIn()}
                />
              </div>
              <button
                onClick={handleSignIn}
                disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <div className="text-center pt-4 border-t border-[#cfe7df] dark:border-[#2a5042]">
                <p className="text-sm text-[#4c9a80] dark:text-[#7ab39d]">
                  Don't have an account?{' '}
                  <button
                    onClick={() => {
                      setMode('signup')
                      setMessage('')
                      setEmail('')
                      setPassword('')
                    }}
                    className="text-primary font-semibold hover:underline"
                  >
                    Create Account
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : mode === 'signup' && !userType ? (
          /* User Type Selection for Signup */
          <div className="bg-white dark:bg-[#1e3a31] rounded-2xl shadow-xl p-8 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="text-center mb-8">
              <div className="inline-block size-16 text-primary mb-4">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13.8261 17.4264C16.7203 18.1174 20.2244 18.5217 24 18.5217C27.7756 18.5217 31.2797 18.1174 34.1739 17.4264C36.9144 16.7722 39.9967 15.2331 41.3563 14.1648L24.8486 40.6391C24.4571 41.267 23.5429 41.267 23.1514 40.6391L6.64374 14.1648C8.00331 15.2331 11.0856 16.7722 13.8261 17.4264Z" fill="currentColor"></path>
                </svg>
              </div>
              <h2 className="text-[#0d1b17] dark:text-white text-2xl font-black mb-2">Create Account</h2>
              <p className="text-[#4c9a80] text-sm">Choose your account type</p>
            </div>

            <div className="space-y-4">
              {/* Citizen Option */}
              <button
                onClick={() => setUserType('citizen')}
                className="w-full p-6 rounded-xl border-2 border-[#cfe7df] dark:border-[#2a5042] hover:border-primary hover:bg-[#f0f9f6] dark:hover:bg-primary/10 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl text-blue-600 dark:text-blue-400">person</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-[#0d1b17] dark:text-white font-bold text-lg group-hover:text-primary transition-colors">
                      Citizen Account
                    </h3>
                    <p className="text-[#4c9a80] dark:text-[#7ab39d] text-sm mt-1">
                      Report issues, track complaints, and engage with your community
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-gray-400 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </div>
              </button>

              {/* Authority Option */}
              <button
                onClick={() => setUserType('authority')}
                className="w-full p-6 rounded-xl border-2 border-[#cfe7df] dark:border-[#2a5042] hover:border-primary hover:bg-[#f0f9f6] dark:hover:bg-primary/10 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl text-green-600 dark:text-green-400">shield_person</span>
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-[#0d1b17] dark:text-white font-bold text-lg group-hover:text-primary transition-colors">
                      Authority Account
                    </h3>
                    <p className="text-[#4c9a80] dark:text-[#7ab39d] text-sm mt-1">
                      Manage issues, update statuses, and access analytics
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-gray-400 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </div>
              </button>

              <div className="text-center pt-4 border-t border-[#cfe7df] dark:border-[#2a5042]">
                <p className="text-sm text-[#4c9a80] dark:text-[#7ab39d]">
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setMode('signin')
                      setUserType(null)
                      setMessage('')
                      setEmail('')
                      setPassword('')
                    }}
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Sign Up Form with Selected User Type */
          <div className="bg-white dark:bg-[#1e3a31] rounded-2xl shadow-xl p-8 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="text-center mb-8">
              <div className="inline-block size-16 text-primary mb-4">
                {userType === 'citizen' ? (
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-blue-600 dark:text-blue-400">person</span>
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl text-green-600 dark:text-green-400">shield_person</span>
                  </div>
                )}
              </div>
              <h2 className="text-[#0d1b17] dark:text-white text-2xl font-black mb-2">
                {userType === 'citizen' ? 'Create Citizen Account' : 'Create Authority Account'}
              </h2>
              <p className="text-[#4c9a80] text-sm">
                {userType === 'citizen' ? 'Join the community and make a difference' : 'Help manage and resolve civic issues'}
              </p>
              <button
                onClick={() => setUserType(null)}
                className="mt-3 text-sm text-[#4c9a80] hover:text-primary transition-colors flex items-center gap-1 mx-auto"
              >
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Change account type
              </button>
            </div>

            {message && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${
                message.includes('successful') 
                  ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800' 
                  : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
              }`}>
                {message}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-[#0d1b17] dark:text-white text-sm font-semibold mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-[#0d1b17] dark:text-white text-sm font-semibold mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="••••••••"
                  onKeyDown={(e) => e.key === 'Enter' && handleSignUp()}
                />
              </div>
              <button
                onClick={handleSignUp}
                disabled={loading}
                className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
              <div className="text-center pt-4 border-t border-[#cfe7df] dark:border-[#2a5042]">
                <p className="text-sm text-[#4c9a80] dark:text-[#7ab39d]">
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setMode('signin')
                      setUserType(null)
                      setMessage('')
                      setEmail('')
                      setPassword('')
                    }}
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
