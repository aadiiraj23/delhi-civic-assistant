import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function Landing() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null)
    })
  }, [])

  const handleGetStarted = () => {
    if (user) {
      navigate('/report')
    } else {
      navigate('/auth')
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center bg-background-light dark:bg-background-dark">{/* Hero Section */}
      <section className="w-full max-w-[1280px] px-4 md:px-10 py-10">
        <div className="relative overflow-hidden rounded-2xl bg-[#0a1813] min-h-[540px]">
          <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay bg-cover bg-center"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200')" }}>
          </div>
          <div className="relative flex min-h-[540px] flex-col gap-8 items-start justify-center px-8 md:px-20 py-16 z-10">
            <div className="max-w-2xl flex flex-col gap-6">
              <span className="bg-primary/20 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest inline-block w-fit">
                Sustainable Development Goal 11
              </span>
              <h1 className="text-white text-5xl md:text-6xl font-black leading-[1.1] tracking-tight">
                Building a Greener, Cleaner Delhi <span className="text-primary">Together.</span>
              </h1>
              <p className="text-gray-300 text-lg md:text-xl font-medium leading-relaxed">
                Report civic issues, track resolutions in real-time, and join a community dedicated to urban sustainability. Your voice shapes the city's future.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleGetStarted}
                className="flex items-center gap-2 min-w-[200px] cursor-pointer justify-center rounded-xl h-14 px-8 bg-primary text-white text-lg font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
              >
                <span className="material-symbols-outlined">login</span>
                <span className="truncate">{user ? 'Go to Dashboard' : 'Get Started'}</span>
              </button>
              {!user && (
                <button 
                  onClick={() => navigate('/auth')}
                  className="flex items-center gap-2 min-w-[200px] cursor-pointer justify-center rounded-xl h-14 px-8 border-2 border-white/20 text-white text-lg font-bold hover:bg-white/10 transition-colors"
                >
                  <span className="material-symbols-outlined">person</span>
                  <span className="truncate">Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="w-full max-w-[1280px] px-4 md:px-10 -mt-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-3 rounded-2xl p-8 bg-white dark:bg-[#1e3a31] border border-[#cfe7df] dark:border-[#2a5042] shadow-xl shadow-black/5">
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-primary text-3xl">task_alt</span>
              <span className="text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded">+12% this month</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-gray-300 text-base font-semibold">Total Issues Resolved</p>
              <p className="text-primary tracking-tight text-4xl font-black">45,000+</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl p-8 bg-white dark:bg-[#1e3a31] border border-[#cfe7df] dark:border-[#2a5042] shadow-xl shadow-black/5">
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-water-blue text-3xl">group</span>
              <span className="text-xs font-bold text-water-blue px-2 py-0.5 bg-water-blue/10 rounded">Active Now</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-gray-300 text-base font-semibold">Active Community Members</p>
              <p className="text-water-blue tracking-tight text-4xl font-black">120k+</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl p-8 bg-white dark:bg-[#1e3a31] border border-[#cfe7df] dark:border-[#2a5042] shadow-xl shadow-black/5">
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-warm-amber text-3xl">delete_sweep</span>
              <span className="text-xs font-bold text-warm-amber px-2 py-0.5 bg-warm-amber/10 rounded">Impact Goal: 1k</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-gray-300 text-base font-semibold">Tons of Waste Managed</p>
              <p className="text-warm-amber tracking-tight text-4xl font-black">850 Tons</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Categories */}
      <section className="w-full max-w-[1280px] px-4 md:px-10 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="max-w-xl">
            <h2 className="text-[#0d1b17] dark:text-white text-3xl font-black leading-tight tracking-tight mb-2">
              Quick Access Categories
            </h2>
            <p className="text-gray-600 dark:text-gray-400 font-medium">
              Select a category to view reports or file a new concern directly to the relevant authorities.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="group flex flex-col gap-4 p-6 bg-white dark:bg-[#1e3a31] rounded-2xl border border-[#cfe7df] dark:border-transparent hover:border-primary dark:hover:border-primary transition-all cursor-pointer">
            <div className="size-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary group-hover:text-white">
              <span className="material-symbols-outlined text-3xl">recycling</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-white text-lg font-bold leading-tight mb-1">Waste Management</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-snug">Illegal dumping & collection</p>
            </div>
          </div>
          <div className="group flex flex-col gap-4 p-6 bg-white dark:bg-[#1e3a31] rounded-2xl border border-[#cfe7df] dark:border-transparent hover:border-primary dark:hover:border-primary transition-all cursor-pointer">
            <div className="size-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary group-hover:text-white">
              <span className="material-symbols-outlined text-3xl">air</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-white text-lg font-bold leading-tight mb-1">Air Quality</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-snug">AQI reporting & hotspots</p>
            </div>
          </div>
          <div className="group flex flex-col gap-4 p-6 bg-white dark:bg-[#1e3a31] rounded-2xl border border-[#cfe7df] dark:border-transparent hover:border-water-blue dark:hover:border-water-blue transition-all cursor-pointer">
            <div className="size-14 rounded-xl bg-water-blue/10 flex items-center justify-center text-water-blue transition-colors group-hover:bg-water-blue group-hover:text-white">
              <span className="material-symbols-outlined text-3xl">water_drop</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-white text-lg font-bold leading-tight mb-1">Water Supply</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-snug">Leakage & supply schedules</p>
            </div>
          </div>
          <div className="group flex flex-col gap-4 p-6 bg-white dark:bg-[#1e3a31] rounded-2xl border border-[#cfe7df] dark:border-transparent hover:border-primary dark:hover:border-primary transition-all cursor-pointer">
            <div className="size-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary group-hover:text-white">
              <span className="material-symbols-outlined text-3xl">directions_bus</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-white text-lg font-bold leading-tight mb-1">Transportation</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-snug">Transit feedback & roads</p>
            </div>
          </div>
          <div className="group flex flex-col gap-4 p-6 bg-white dark:bg-[#1e3a31] rounded-2xl border border-[#cfe7df] dark:border-transparent hover:border-warm-amber dark:hover:border-warm-amber transition-all cursor-pointer">
            <div className="size-14 rounded-xl bg-warm-amber/10 flex items-center justify-center text-warm-amber transition-colors group-hover:bg-warm-amber group-hover:text-white">
              <span className="material-symbols-outlined text-3xl">wb_sunny</span>
            </div>
            <div>
              <p className="text-[#0d1b17] dark:text-white text-lg font-bold leading-tight mb-1">Energy</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium leading-snug">Solar & street lights</p>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: RTI Automation Suite Feature - PROMINENT PLACEMENT */}
      <section className="w-full max-w-[1280px] px-4 md:px-10 py-10">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 min-h-[300px] border-2 border-indigo-400/30 shadow-2xl shadow-indigo-500/20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
          
          <div className="relative flex min-h-[300px] flex-col lg:flex-row gap-8 items-center justify-between px-8 md:px-12 py-10 z-10">
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <span className="material-symbols-outlined text-white text-4xl">gavel</span>
                </div>
                <span className="bg-yellow-400 text-indigo-900 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
                  ✨ NEW FEATURE
                </span>
              </div>
              
              <h2 className="text-white text-3xl md:text-4xl font-black leading-tight tracking-tight">
                RTI Automation Suite
              </h2>
              
              <p className="text-indigo-100 text-lg font-medium leading-relaxed max-w-2xl">
                File Right to Information requests in minutes with AI-powered legal assistance. Auto-generate compliant RTI applications, track 30-day deadlines, and create appeal letters when needed.
              </p>
              
              <div className="flex flex-wrap gap-6 mt-2">
                <div className="flex items-center gap-2 text-white">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <span className="material-symbols-outlined text-xl">psychology</span>
                  </div>
                  <div>
                    <p className="text-xs text-indigo-200 font-semibold">AI Converter</p>
                    <p className="text-sm font-bold">Plain Text → Legal Questions</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <span className="material-symbols-outlined text-xl">apartment</span>
                  </div>
                  <div>
                    <p className="text-xs text-indigo-200 font-semibold">500+ PIOs</p>
                    <p className="text-sm font-bold">Auto-Match Department</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <span className="material-symbols-outlined text-xl">schedule</span>
                  </div>
                  <div>
                    <p className="text-xs text-indigo-200 font-semibold">30-Day Timer</p>
                    <p className="text-sm font-bold">Auto-Appeal Ready</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate('/rti')}
                className="flex items-center gap-3 min-w-[220px] cursor-pointer justify-center rounded-xl h-14 px-8 bg-white text-indigo-700 text-lg font-black shadow-xl hover:scale-105 transition-transform"
              >
                <span className="material-symbols-outlined text-2xl">description</span>
                <span>File New RTI</span>
              </button>
              <button
                onClick={() => navigate('/rti/dashboard')}
                className="flex items-center gap-3 min-w-[220px] cursor-pointer justify-center rounded-xl h-14 px-8 border-2 border-white/30 text-white text-base font-bold hover:bg-white/10 transition-colors"
              >
                <span className="material-symbols-outlined">dashboard</span>
                <span>Track Applications</span>
              </button>
              <button
                onClick={() => navigate('/rti/directory')}
                className="flex items-center gap-3 min-w-[220px] cursor-pointer justify-center rounded-xl h-12 px-6 text-white/80 text-sm font-semibold hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-lg">directory_sync</span>
                <span>Browse PIO Directory</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="w-full bg-[#eef5f2] dark:bg-[#0c1a15] py-20 flex justify-center">
        <div className="max-w-[1280px] px-10 w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-white/50 dark:bg-black/20 shadow-2xl relative">
              <img 
                alt="Environmental action" 
                className="w-full h-full object-cover"
                src="https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800"
              />
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <h2 className="text-[#0d1b17] dark:text-white text-4xl font-black tracking-tight leading-tight">
              Empowering Citizens for Urban Resilience
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
              Our platform bridges the gap between Delhi's residents and local authorities. By leveraging real-time data and community crowdsourcing, we create a more responsive and sustainable urban environment.
            </p>
            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <div className="mt-1 size-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-xs font-bold">check</span>
                </div>
                <p className="text-[#0d1b17] dark:text-gray-300 font-semibold">Direct line to Municipal Corporations (MCD)</p>
              </li>
              <li className="flex items-start gap-3">
                <div className="mt-1 size-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-xs font-bold">check</span>
                </div>
                <p className="text-[#0d1b17] dark:text-gray-300 font-semibold">Transparency through public tracking dashboards</p>
              </li>
              <li className="flex items-start gap-3">
                <div className="mt-1 size-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-xs font-bold">check</span>
                </div>
                <p className="text-[#0d1b17] dark:text-gray-300 font-semibold">Incentives for community-led cleaning drives</p>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}
