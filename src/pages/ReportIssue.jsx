import React, { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ReportIssue() {
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('waste')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.from('issues').insert([
        { description, category, location, status: 'reported' }
      ])
      if (error) throw error
      setSuccess(true)
      setDescription('')
      setLocation('')
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error('Error submitting issue:', err)
      alert('Error submitting issue. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex-1 flex justify-center py-8 px-4 md:px-10 lg:px-40 bg-background-light dark:bg-background-dark">
      <div className="max-w-[1100px] w-full flex flex-col gap-6">
        {/* Progress Section */}
        <div className="bg-white dark:bg-[#152a24] rounded-xl p-6 shadow-sm border border-[#e7f3ef] dark:border-[#2a3c36]">
          <h1 className="text-[#0d1b17] dark:text-white tracking-tight text-2xl font-bold pb-2">
            Report a New Civic Issue
          </h1>
          <p className="text-[#4c9a80] dark:text-gray-400 text-sm mb-6">
            Step 1: Provide details about the issue. Our AI will help categorize and route your report.
          </p>
        </div>

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center gap-3">
            <span className="material-symbols-outlined text-green-600">check_circle</span>
            <p className="text-green-800 dark:text-green-300 font-semibold">Issue reported successfully!</p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Form Area */}
          <div className="flex-[2] flex flex-col gap-6">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-[#152a24] rounded-xl p-6 shadow-sm border border-[#e7f3ef] dark:border-[#2a3c36]">
              {/* Issue Description */}
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-[#0d1b17] dark:text-white text-base font-semibold">
                  What's the issue?
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="form-input flex w-full resize-none overflow-hidden rounded-xl text-[#0d1b17] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent min-h-40 placeholder:text-[#4c9a80] p-4 text-base font-normal leading-relaxed"
                  placeholder="Describe the problem in detail (e.g., 'Large pothole near the main market entrance blocking traffic...')"
                />
              </div>

              {/* Location */}
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-[#0d1b17] dark:text-white text-base font-semibold">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="form-input flex w-full rounded-xl text-[#0d1b17] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent placeholder:text-[#4c9a80] p-4 text-base font-normal"
                  placeholder="Enter area/locality (e.g., Hauz Khas Village, Block B)"
                />
              </div>

              {/* Category Selection */}
              <div className="flex flex-col gap-2 mb-6">
                <label className="text-[#0d1b17] dark:text-white text-base font-semibold">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-select w-full rounded-xl border border-[#cfe7df] dark:border-[#2a3c36] bg-transparent text-[#0d1b17] dark:text-white h-12 px-4 focus:ring-primary focus:border-primary"
                >
                  <option value="waste">Waste Management</option>
                  <option value="water">Water Supply</option>
                  <option value="electricity">Electricity & Lighting</option>
                  <option value="roads">Roads & Potholes</option>
                  <option value="air">Air Quality</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2.5 rounded-xl bg-primary text-white font-bold flex items-center gap-2 hover:opacity-90 shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
                >
                  {loading ? 'Submitting...' : 'Submit Report'}
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </form>
          </div>

          {/* Sidebar */}
          <aside className="flex-1 flex flex-col gap-6">
            {/* AI Suggestion */}
            <div className="bg-white dark:bg-[#152a24] rounded-xl p-6 shadow-sm border border-primary/30">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-4">
                Authority Suggestion
              </h3>
              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-4">
                  <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-2xl">account_balance</span>
                  </div>
                  <div>
                    <p className="text-xs text-[#4c9a80] font-medium uppercase">Target Authority</p>
                    <p className="text-base font-bold text-[#0d1b17] dark:text-white">MCD - {category === 'waste' ? 'Waste Management' : category === 'water' ? 'Water Supply' : 'Infrastructure'}</p>
                  </div>
                </div>
                <div className="p-3 bg-background-light dark:bg-[#2a3c36] rounded-lg">
                  <p className="text-xs leading-relaxed text-[#4c9a80] dark:text-gray-300">
                    Your report will be routed to the appropriate authority based on the category selected.
                  </p>
                </div>
              </div>
            </div>

            {/* Help Card */}
            <div className="bg-primary/5 rounded-xl p-6 border border-primary/20">
              <p className="text-sm text-[#0d1b17] dark:text-white font-medium mb-2">Need help?</p>
              <p className="text-xs text-[#4c9a80] mb-4">
                Provide clear details and specific location information for faster resolution.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
