import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { ChevronLeft, ChevronRight, FileText, Building2, ScrollText, Home, LayoutDashboard, X } from 'lucide-react'
import ConverterEngine from '../components/rti/ConverterEngine'
import PIOIdentification from '../components/rti/PIOIdentification'
import DocumentFormatter from '../components/rti/DocumentFormatter'

export default function RTIFilingWizard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [currentStage, setCurrentStage] = useState(1)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [user, setUser] = useState(null)
  const [viewMode, setViewMode] = useState(false)

  // RTI Application State
  const [rtiApplication, setRtiApplication] = useState({
    plain_query: '',
    generated_questions: [],
    questioning_strategy: 'standard',
    pio_id: null,
    pio_override: false,
    applicant_name: '',
    father_husband_name: '',
    full_address: '',
    mobile_number: '',
    email_id: '',
    payment_transaction_id: '',
    status: 'draft'
  })

  const [selectedPIO, setSelectedPIO] = useState(null)
  const [saveStatus, setSaveStatus] = useState('')

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    // Check if we're in view mode from dashboard
    const viewRTIData = sessionStorage.getItem('viewRTI')
    if (viewRTIData) {
      const rtiData = JSON.parse(viewRTIData)
      setViewMode(true)
      setRtiApplication({
        ...rtiData,
        generated_questions: rtiData.generated_questions || []
      })
      // Load PIO data
      if (rtiData.pio_id) {
        loadPIO(rtiData.pio_id)
      }
      sessionStorage.removeItem('viewRTI')
    }
  }, [])

  const loadPIO = async (pioId) => {
    try {
      const { data, error } = await supabase
        .from('pio_directory')
        .select('*')
        .eq('id', pioId)
        .single()
      
      if (!error && data) {
        setSelectedPIO(data)
      }
    } catch (error) {
      console.error('Error loading PIO:', error)
    }
  }

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/auth')
    } else {
      setUser(user)
      // Pre-fill email
      setRtiApplication(prev => ({ ...prev, email_id: user.email }))
    }
  }

  const stages = [
    { number: 1, name: 'Converter Engine', icon: FileText, desc: 'Translate your query' },
    { number: 2, name: 'PIO Identification', icon: Building2, desc: 'Find the right authority' },
    { number: 3, name: 'Document Formatter', icon: ScrollText, desc: 'Generate RTI document' }
  ]

  const handleStageChange = (stageNumber) => {
    // Validation before moving forward
    if (stageNumber > currentStage) {
      if (currentStage === 1 && (!rtiApplication.plain_query || rtiApplication.generated_questions.length === 0)) {
        alert('Please enter your query and generate questions before proceeding')
        return
      }
      if (currentStage === 2 && !selectedPIO) {
        alert('Please identify the PIO before proceeding')
        return
      }
    }
    setCurrentStage(stageNumber)
  }

  const saveAsDraft = async () => {
    if (!user) return

    try {
      setSaveStatus('Saving...')
      
      const dataToSave = {
        ...rtiApplication,
        user_id: user.id,
        pio_id: selectedPIO?.id || null,
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('rti_applications')
        .upsert(dataToSave)
        .select()

      if (error) throw error

      setSaveStatus('✓ Saved')
      setTimeout(() => setSaveStatus(''), 2000)
    } catch (error) {
      console.error('Error saving draft:', error)
      setSaveStatus('❌ Error saving')
    }
  }

  const handleFileRTI = async () => {
    if (!selectedPIO || !rtiApplication.applicant_name || !rtiApplication.full_address || !rtiApplication.mobile_number) {
      alert('Please complete all required fields')
      return
    }

    try {
      const dataToFile = {
        ...rtiApplication,
        user_id: user.id,
        pio_id: selectedPIO.id,
        status: 'filed',
        filed_date: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('rti_applications')
        .insert(dataToFile)
        .select()

      if (error) throw error

      alert('✅ RTI Application Filed Successfully!\n\nYou can track your application from the Dashboard.')
      navigate('/rti/dashboard')
    } catch (error) {
      console.error('Error filing RTI:', error)
      alert('Error filing RTI. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="flex h-screen">
        {/* COLLAPSIBLE SIDEBAR */}
        <aside className={`${sidebarCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-indigo-600 to-indigo-800 text-white transition-all duration-300 flex flex-col shadow-2xl`}>
          {/* Header */}
          <div className="p-6 border-b border-indigo-500 flex items-center justify-between">
            {!sidebarCollapsed && (
              <div>
                <h2 className="text-xl font-bold">RTI Wizard</h2>
                <p className="text-xs text-indigo-200 mt-1">Legal Automation Suite</p>
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 hover:bg-indigo-700 rounded-lg transition"
            >
              {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-700 transition group"
            >
              <Home size={20} />
              {!sidebarCollapsed && <span className="text-sm font-medium">Home</span>}
            </button>

            <button
              onClick={() => navigate('/rti')}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-indigo-700 transition group"
            >
              <FileText size={20} />
              {!sidebarCollapsed && <span className="text-sm font-medium">New RTI</span>}
            </button>

            <button
              onClick={() => navigate('/rti/dashboard')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-700 transition group"
            >
              <LayoutDashboard size={20} />
              {!sidebarCollapsed && <span className="text-sm font-medium">My Filings (Dashboard)</span>}
            </button>

            <button
              onClick={() => navigate('/rti/directory')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-700 transition group"
            >
              <Building2 size={20} />
              {!sidebarCollapsed && <span className="text-sm font-medium">PIO Directory</span>}
            </button>

            <button
              onClick={() => navigate('/rti/appeals')}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-700 transition group"
            >
              <ScrollText size={20} />
              {!sidebarCollapsed && <span className="text-sm font-medium">Appeal Templates</span>}
            </button>
          </nav>

          {/* Stage Progress */}
          {!sidebarCollapsed && (
            <div className="p-4 border-t border-indigo-500">
              <h3 className="text-xs font-semibold text-indigo-200 mb-3">FILING PROGRESS</h3>
              <div className="space-y-2">
                {stages.map((stage) => (
                  <div
                    key={stage.number}
                    onClick={() => handleStageChange(stage.number)}
                    className={`p-3 rounded-lg cursor-pointer transition ${
                      currentStage === stage.number
                        ? 'bg-white text-indigo-700 shadow-lg'
                        : currentStage > stage.number
                        ? 'bg-indigo-700 text-white'
                        : 'bg-indigo-800/50 text-indigo-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        currentStage === stage.number ? 'bg-indigo-700 text-white' : 
                        currentStage > stage.number ? 'bg-green-500 text-white' : 'bg-indigo-900 text-indigo-400'
                      }`}>
                        {currentStage > stage.number ? '✓' : stage.number}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-semibold">{stage.name}</div>
                        <div className="text-[10px] opacity-70">{stage.desc}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* MAIN STAGE */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* View Mode Banner */}
          {viewMode && (
            <div className="bg-blue-600 text-white px-8 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText size={20} />
                <div>
                  <p className="font-bold">Viewing RTI Application</p>
                  <p className="text-xs text-blue-100">
                    RTI Number: {rtiApplication.rti_application_number || `RTI-${rtiApplication.id?.substring(0, 8).toUpperCase()}`}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setViewMode(false)
                  navigate('/rti/dashboard')
                }}
                className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition font-semibold"
              >
                <X size={16} />
                Close & Return
              </button>
            </div>
          )}

          {/* Top Bar */}
          <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-8 py-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Stage {currentStage}: {stages[currentStage - 1].name}
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {stages[currentStage - 1].desc}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {saveStatus && (
                  <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {saveStatus}
                  </span>
                )}
                <button
                  onClick={saveAsDraft}
                  className="px-4 py-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition text-sm font-medium"
                >
                  Save Draft
                </button>
                {currentStage === 3 && !viewMode && (
                  <button
                    onClick={handleFileRTI}
                    className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition text-sm font-bold shadow-lg"
                  >
                    📨 File RTI Application
                  </button>
                )}
                {viewMode && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <FileText size={16} />
                    <span className="font-medium">Read-Only View</span>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Stage Content */}
          <div className="flex-1 overflow-y-auto p-8">
            {currentStage === 1 && (
              <ConverterEngine
                rtiApplication={rtiApplication}
                setRtiApplication={setRtiApplication}
              />
            )}
            {currentStage === 2 && (
              <PIOIdentification
                rtiApplication={rtiApplication}
                selectedPIO={selectedPIO}
                setSelectedPIO={setSelectedPIO}
              />
            )}
            {currentStage === 3 && (
              <DocumentFormatter
                rtiApplication={rtiApplication}
                setRtiApplication={setRtiApplication}
                selectedPIO={selectedPIO}
              />
            )}
          </div>

          {/* Bottom Navigation */}
          <footer className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 px-8 py-4 shadow-lg">
            <div className="flex justify-between items-center">
              <button
                onClick={() => handleStageChange(Math.max(1, currentStage - 1))}
                disabled={currentStage === 1}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition font-medium ${
                  currentStage === 1
                    ? 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                }`}
              >
                <ChevronLeft size={18} />
                Previous Stage
              </button>

              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                Step {currentStage} of {stages.length}
              </div>

              <button
                onClick={() => handleStageChange(Math.min(stages.length, currentStage + 1))}
                disabled={currentStage === stages.length}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition font-medium ${
                  currentStage === stages.length
                    ? 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
                }`}
              >
                Next Stage
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
