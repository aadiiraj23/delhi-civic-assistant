import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Building2, Search, CheckCircle, AlertCircle, Edit, Mail, Phone, MapPin, Lightbulb } from 'lucide-react'

export default function PIOIdentification({ rtiApplication, selectedPIO, setSelectedPIO }) {
  const [pioDirectory, setPioDirectory] = useState([])
  const [filteredPIOs, setFilteredPIOs] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [autoMatchedPIO, setAutoMatchedPIO] = useState(null)
  const [showManualOverride, setShowManualOverride] = useState(false)
  const [matchConfidence, setMatchConfidence] = useState(0)

  useEffect(() => {
    loadPIODirectory()
  }, [])

  useEffect(() => {
    if (pioDirectory.length > 0 && rtiApplication.plain_query) {
      autoMatchPIO()
    }
  }, [pioDirectory, rtiApplication.plain_query])

  useEffect(() => {
    filterPIOs()
  }, [searchTerm, pioDirectory])

  const loadPIODirectory = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('pio_directory')
        .select('*')
        .order('department_name')

      if (error) throw error
      setPioDirectory(data || [])
    } catch (error) {
      console.error('Error loading PIO directory:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const autoMatchPIO = () => {
    const queryLower = rtiApplication.plain_query.toLowerCase()
    let bestMatch = null
    let highestScore = 0

    pioDirectory.forEach(pio => {
      let score = 0

      // Check keywords match
      if (pio.keywords && Array.isArray(pio.keywords)) {
        pio.keywords.forEach(keyword => {
          if (queryLower.includes(keyword.toLowerCase())) {
            score += 3 // High weight for keyword match
          }
        })
      }

      // Check department name match
      const deptWords = pio.department_name.toLowerCase().split(' ')
      deptWords.forEach(word => {
        if (word.length > 3 && queryLower.includes(word)) {
          score += 2
        }
      })

      // Check jurisdiction match
      if (pio.jurisdiction) {
        const jurisdictionWords = pio.jurisdiction.toLowerCase().split(' ')
        jurisdictionWords.forEach(word => {
          if (word.length > 3 && queryLower.includes(word)) {
            score += 1
          }
        })
      }

      if (score > highestScore) {
        highestScore = score
        bestMatch = pio
      }
    })

    if (bestMatch && highestScore > 0) {
      setAutoMatchedPIO(bestMatch)
      setSelectedPIO(bestMatch)
      setMatchConfidence(Math.min(highestScore * 10, 100)) // Convert to percentage
    } else {
      setAutoMatchedPIO(null)
      setMatchConfidence(0)
    }
  }

  const filterPIOs = () => {
    if (!searchTerm.trim()) {
      setFilteredPIOs(pioDirectory.slice(0, 20)) // Show first 20
      return
    }

    const searchLower = searchTerm.toLowerCase()
    const filtered = pioDirectory.filter(pio => 
      pio.department_name.toLowerCase().includes(searchLower) ||
      pio.pio_name.toLowerCase().includes(searchLower) ||
      (pio.keywords && pio.keywords.some(kw => kw.toLowerCase().includes(searchLower))) ||
      (pio.jurisdiction && pio.jurisdiction.toLowerCase().includes(searchLower))
    )

    setFilteredPIOs(filtered)
  }

  const handleManualSelect = (pio) => {
    setSelectedPIO(pio)
    setShowManualOverride(false)
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 70) return 'text-green-600 bg-green-100 dark:bg-green-900/30'
    if (confidence >= 40) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30'
    return 'text-red-600 bg-red-100 dark:bg-red-900/30'
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Auto-Matched PIO Card */}
      {selectedPIO && !showManualOverride ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 border-2 border-indigo-500">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-full">
                <Building2 className="text-indigo-600 dark:text-indigo-400" size={32} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Identified Authority
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Based on your query analysis
                </p>
              </div>
            </div>
            {matchConfidence > 0 && (
              <div className={`px-4 py-2 rounded-lg font-bold text-sm ${getConfidenceColor(matchConfidence)}`}>
                {matchConfidence}% Match
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-700 dark:to-slate-600 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    {selectedPIO.department_name}
                  </h3>
                  {selectedPIO.ministry_name && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                      {selectedPIO.ministry_name}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-300 dark:border-slate-500 pt-4">
                  <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                    Public Information Officer
                  </h4>
                  <p className="text-base font-bold text-gray-900 dark:text-white">
                    {selectedPIO.pio_name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {selectedPIO.pio_designation}
                  </p>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Mail className="text-indigo-600 dark:text-indigo-400 mt-1 flex-shrink-0" size={18} />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Email</p>
                    <p className="text-sm text-gray-900 dark:text-white break-all">
                      {selectedPIO.email_address}
                    </p>
                  </div>
                </div>

                {selectedPIO.phone_number && (
                  <div className="flex items-start gap-3">
                    <Phone className="text-indigo-600 dark:text-indigo-400 mt-1 flex-shrink-0" size={18} />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Phone</p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {selectedPIO.phone_number}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <MapPin className="text-indigo-600 dark:text-indigo-400 mt-1 flex-shrink-0" size={18} />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Office Address</p>
                    <p className="text-sm text-gray-900 dark:text-white leading-relaxed">
                      {selectedPIO.office_address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {selectedPIO.jurisdiction && (
              <div className="mt-6 pt-4 border-t border-gray-300 dark:border-slate-500">
                <div className="flex items-start gap-2">
                  <Lightbulb className="text-yellow-600 dark:text-yellow-400 mt-1 flex-shrink-0" size={18} />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold mb-1">JURISDICTION</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {selectedPIO.jurisdiction}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowManualOverride(true)}
              className="flex-1 px-6 py-3 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition font-medium flex items-center justify-center gap-2"
            >
              <Edit size={18} />
              Choose Different Authority
            </button>
            <button
              onClick={() => {
                // Proceed with this PIO
                console.log('Proceeding with PIO:', selectedPIO)
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition font-bold flex items-center justify-center gap-2 shadow-lg"
            >
              <CheckCircle size={18} />
              Confirm & Continue
            </button>
          </div>

          {matchConfidence < 70 && (
            <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-xs font-semibold text-yellow-800 dark:text-yellow-300">
                    Low Confidence Match
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                    The AI could not find a strong match. Please verify this is the correct authority or use manual selection.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Manual Override / Search Interface */
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Building2 className="text-indigo-600" size={28} />
              PIO Directory - Manual Selection
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Search from 500+ Public Information Officers across India
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by department, ministry, keywords (e.g., 'education', 'health', 'transport')..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>

          {/* PIO List */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="text-gray-600 dark:text-gray-400 mt-4">Loading PIO Directory...</p>
            </div>
          ) : filteredPIOs.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={48} />
              <p className="text-gray-600 dark:text-gray-400">No PIOs found matching your search</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredPIOs.map((pio) => (
                <div
                  key={pio.id}
                  onClick={() => handleManualSelect(pio)}
                  className="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 hover:bg-indigo-50 dark:hover:bg-slate-600 cursor-pointer transition border-2 border-transparent hover:border-indigo-500"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 dark:text-white text-base mb-1">
                        {pio.department_name}
                      </h3>
                      {pio.ministry_name && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-2">
                          {pio.ministry_name}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-2">
                        <span className="font-medium">{pio.pio_name}</span>
                        <span className="text-xs">•</span>
                        <span className="text-xs">{pio.pio_designation}</span>
                      </div>
                      {pio.keywords && pio.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {pio.keywords.slice(0, 4).map((keyword, idx) => (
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
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-semibold">
                      Select
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedPIO && (
            <div className="mt-6">
              <button
                onClick={() => setShowManualOverride(false)}
                className="w-full px-6 py-3 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition font-medium"
              >
                ← Back to Selected Authority
              </button>
            </div>
          )}
        </div>
      )}

      {/* Help Section */}
      <div className="mt-6 bg-blue-50 dark:bg-slate-800 rounded-lg p-5 border border-blue-200 dark:border-slate-700">
        <h3 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-2">
          💡 How PIO Identification Works
        </h3>
        <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1.5">
          <li>• <span className="font-semibold">AI Auto-Match:</span> The system analyzes your query and matches it with the most relevant PIO from our directory</li>
          <li>• <span className="font-semibold">Match Confidence:</span> Higher percentage means stronger match based on keywords and jurisdiction</li>
          <li>• <span className="font-semibold">Manual Override:</span> Not confident about the match? Search and select from 500+ PIOs manually</li>
          <li>• <span className="font-semibold">Pro Tip:</span> If your query involves multiple departments, file separate RTIs for each</li>
        </ul>
      </div>
    </div>
  )
}
