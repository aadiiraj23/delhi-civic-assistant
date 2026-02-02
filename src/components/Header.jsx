import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function Header() {
  const [user, setUser] = useState(null)
  const [userType, setUserType] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const isLandingPage = location.pathname === '/'

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const currentUser = data?.session?.user ?? null
      setUser(currentUser)
      setUserType(currentUser?.user_metadata?.user_type)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null
      setUser(currentUser)
      setUserType(currentUser?.user_metadata?.user_type)
    })
    return () => {
      if (listener && listener.subscription) listener.subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-[#cfe7df] dark:border-[#1e3a31] px-10 py-4 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="size-8 text-primary">
          <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path d="M13.8261 17.4264C16.7203 18.1174 20.2244 18.5217 24 18.5217C27.7756 18.5217 31.2797 18.1174 34.1739 17.4264C36.9144 16.7722 39.9967 15.2331 41.3563 14.1648L24.8486 40.6391C24.4571 41.267 23.5429 41.267 23.1514 40.6391L6.64374 14.1648C8.00331 15.2331 11.0856 16.7722 13.8261 17.4264Z" fill="currentColor"></path>
          </svg>
        </div>
        <h2 className="text-[#0d1b17] dark:text-white text-xl font-black leading-tight tracking-tight">
          Delhi Civic Assistant
        </h2>
      </div>
      <div className="flex items-center gap-10">
        <nav className="hidden lg:flex items-center gap-8">
          <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/">
            Home
          </Link>
          {user && userType === 'citizen' && (
            <>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/report">
                Report Issue
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/dashboard">
                Dashboard
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/map">
                Community Map
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/rewards">
                🏆 Rewards
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/profile">
                Profile
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/directory">
                Authority Directory
              </Link>
            </>
          )}
          {user && userType === 'authority' && (
            <>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/authority">
                Dashboard
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/map">
                Community Map
              </Link>
              <Link className="text-[#0d1b17] dark:text-[#a1c4b8] text-sm font-semibold hover:text-primary transition-colors" to="/directory">
                Authority Directory
              </Link>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {userType === 'citizen' && (
                <Link
                  to="/report"
                  className="bg-primary hover:bg-primary/90 text-white flex min-w-[100px] items-center justify-center rounded-lg h-10 px-6 text-sm font-bold tracking-wide transition-all shadow-md"
                >
                  <span className="material-symbols-outlined mr-2">report</span>
                  Report Issue
                </Link>
              )}
              <button 
                onClick={signOut}
                className="bg-[#e7f3ef] dark:bg-primary/10 hover:bg-[#d5e8e1] text-[#0d1b17] dark:text-primary flex min-w-[84px] items-center justify-center rounded-lg h-10 px-6 text-sm font-bold tracking-wide transition-all"
              >
                Sign Out
              </button>
            </>
          ) : (
            !isLandingPage && (
              <button 
                onClick={() => navigate('/auth')}
                className="bg-primary hover:bg-primary/90 text-white flex min-w-[100px] items-center justify-center rounded-lg h-10 px-6 text-sm font-bold tracking-wide transition-all shadow-md"
              >
                Login
              </button>
            )
          )}
        </div>
      </div>
    </header>
  )
}
