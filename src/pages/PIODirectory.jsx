import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Building2, Search, Mail, Phone, MapPin, Filter } from 'lucide-react'

export default function PIODirectory() {
  const [pioDirectory, setPioDirectory] = useState([])
  const [filteredPIOs, setFilteredPIOs] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState('all')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadPIODirectory()
  }, [])

  useEffect(() => {
    filterPIOs()
  }, [searchTerm, selectedState, pioDirectory])

  const loadPIODirectory = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('pio_directory')
        .select('*')
        .order('department_name')

      if (error) throw error
      setPioDirectory(data || [])
      setFilteredPIOs(data || [])
    } catch (error) {
      console.error('Error loading PIO directory:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterPIOs = () => {
    let filtered = [...pioDirectory]

    // Filter by state
    if (selectedState !== 'all') {
      filtered = filtered.filter(pio => pio.state === selectedState)
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(pio =>
        pio.department_name.toLowerCase().includes(searchLower) ||
        pio.pio_name.toLowerCase().includes(searchLower) ||
        (pio.keywords && pio.keywords.some(kw => kw.toLowerCase().includes(searchLower))) ||
        (pio.jurisdiction && pio.jurisdiction.toLowerCase().includes(searchLower)) ||
        (pio.ministry_name && pio.ministry_name.toLowerCase().includes(searchLower))
      )
    }

    setFilteredPIOs(filtered)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <Building2 className="text-indigo-600" size={36} />
            Public Information Officers Directory
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Search from 500+ PIOs across Central & State Government departments
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by department, ministry, PIO name, or keywords..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white"
              />
            </div>

            {/* State Filter */}
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white appearance-none"
              >
                <option value="all">All States</option>
                <option value="Delhi">Delhi</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Central">Central Government</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              Showing <strong>{filteredPIOs.length}</strong> of <strong>{pioDirectory.length}</strong> PIOs
            </span>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Clear Search
              </button>
            )}
          </div>
        </div>

        {/* PIO Cards */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-4">Loading PIO Directory...</p>
          </div>
        ) : filteredPIOs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
            <Building2 className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={64} />
            <p className="text-gray-600 dark:text-gray-400">No PIOs found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPIOs.map((pio) => (
              <div
                key={pio.id}
                className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition border border-gray-200 dark:border-slate-700"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex-shrink-0">
                    <Building2 className="text-indigo-600 dark:text-indigo-400" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                      {pio.department_name}
                    </h3>
                    {pio.ministry_name && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 italic mb-3">
                        {pio.ministry_name}
                      </p>
                    )}

                    <div className="space-y-2 mb-3">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-0.5">
                          Public Information Officer
                        </p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          {pio.pio_name}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {pio.pio_designation}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <Mail className="text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" size={14} />
                        <a
                          href={`mailto:${pio.email_address}`}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                        >
                          {pio.email_address}
                        </a>
                      </div>

                      {pio.phone_number && (
                        <div className="flex items-start gap-2">
                          <Phone className="text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" size={14} />
                          <span className="text-gray-700 dark:text-gray-300">{pio.phone_number}</span>
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        <MapPin className="text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" size={14} />
                        <span className="text-gray-700 dark:text-gray-300 text-xs">
                          {pio.office_address}
                        </span>
                      </div>
                    </div>

                    {pio.jurisdiction && (
                      <div className="mt-3 p-2 bg-blue-50 dark:bg-slate-700 rounded border border-blue-200 dark:border-slate-600">
                        <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold mb-0.5">
                          Jurisdiction:
                        </p>
                        <p className="text-xs text-gray-700 dark:text-gray-300">
                          {pio.jurisdiction}
                        </p>
                      </div>
                    )}

                    {pio.keywords && pio.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {pio.keywords.slice(0, 5).map((keyword, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold rounded"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
