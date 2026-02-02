import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { ScrollText, Copy, Download, CheckCircle } from 'lucide-react'

export default function AppealTemplates() {
  const [templates, setTemplates] = useState([])
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState(null)

  // Form data for template placeholders
  const [formData, setFormData] = useState({
    applicant_name: '',
    father_name: '',
    address: '',
    mobile: '',
    email: '',
    department_name: '',
    office_address: '',
    pio_name: '',
    pio_designation: '',
    filing_date: '',
    rti_number: '',
    due_date: '',
    response_date: '',
    first_appeal_date: '',
    missing_info: '',
    exemption_cited: '',
    denial_reasons: ''
  })

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('appeal_templates')
        .select('*')
        .order('appeal_level')

      if (error) throw error
      setTemplates(data || [])
    } catch (error) {
      console.error('Error loading templates:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const replacePlaceholders = (content) => {
    let replaced = content

    // Replace all placeholders with form data
    Object.keys(formData).forEach(key => {
      const placeholder = `{{${key.toUpperCase()}}}`
      const value = formData[key] || `[${key.replace(/_/g, ' ').toUpperCase()}]`
      replaced = replaced.replace(new RegExp(placeholder, 'g'), value)
    })

    // Replace DATE placeholder with current date
    replaced = replaced.replace(/{{DATE}}/g, new Date().toLocaleDateString())

    return replaced
  }

  const handleCopyToClipboard = (content) => {
    const processedContent = replacePlaceholders(content)
    navigator.clipboard.writeText(processedContent)
    setCopiedId(selectedTemplate.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleDownloadText = (content) => {
    const processedContent = replacePlaceholders(content)
    const blob = new Blob([processedContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${selectedTemplate.template_name.replace(/ /g, '_')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getAppealLevelBadge = (level) => {
    const badges = {
      first_appeal: { color: 'bg-yellow-500', text: 'First Appeal' },
      second_appeal: { color: 'bg-orange-500', text: 'Second Appeal' },
      cic_complaint: { color: 'bg-red-500', text: 'CIC Complaint' }
    }
    const badge = badges[level] || badges.first_appeal
    return (
      <span className={`px-3 py-1 ${badge.color} text-white text-xs font-bold rounded-full`}>
        {badge.text}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <ScrollText className="text-indigo-600" size={36} />
            RTI Appeal Templates
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Ready-to-use appeal templates with legal citations and guidance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Template List */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Available Templates
              </h2>

              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`p-4 rounded-lg cursor-pointer transition border-2 ${
                        selectedTemplate?.id === template.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-700'
                          : 'border-gray-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      <div className="mb-2">
                        {getAppealLevelBadge(template.appeal_level)}
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                        {template.template_name}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {template.use_case}
                      </p>
                      {template.legal_citations && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.legal_citations.slice(0, 2).map((citation, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-[9px] font-semibold rounded"
                            >
                              {citation}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Template Preview & Form */}
          <div className="lg:col-span-2 space-y-6">
            {selectedTemplate ? (
              <>
                {/* Form for placeholders */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Fill Template Details
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={formData.applicant_name}
                      onChange={(e) => setFormData({ ...formData, applicant_name: e.target.value })}
                      placeholder="Your Full Name"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      value={formData.father_name}
                      onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                      placeholder="Father's Name"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      placeholder="Mobile Number"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Email Address"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      value={formData.department_name}
                      onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                      placeholder="Department Name"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      value={formData.pio_name}
                      onChange={(e) => setFormData({ ...formData, pio_name: e.target.value })}
                      placeholder="PIO Name"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="date"
                      value={formData.filing_date}
                      onChange={(e) => setFormData({ ...formData, filing_date: e.target.value })}
                      placeholder="RTI Filing Date"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      value={formData.rti_number}
                      onChange={(e) => setFormData({ ...formData, rti_number: e.target.value })}
                      placeholder="RTI Application Number"
                      className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm"
                    />
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Your Full Address"
                      rows={2}
                      className="md:col-span-2 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white text-sm resize-none"
                    />
                  </div>
                </div>

                {/* Template Preview */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Template Preview
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCopyToClipboard(selectedTemplate.template_content)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium flex items-center gap-2"
                      >
                        {copiedId === selectedTemplate.id ? (
                          <>
                            <CheckCircle size={16} />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy size={16} />
                            Copy Text
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDownloadText(selectedTemplate.template_content)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium flex items-center gap-2"
                      >
                        <Download size={16} />
                        Download
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-6 max-h-[600px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-100 font-mono leading-relaxed">
                      {replacePlaceholders(selectedTemplate.template_content)}
                    </pre>
                  </div>

                  {selectedTemplate.legal_citations && (
                    <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <h3 className="text-sm font-bold text-purple-900 dark:text-purple-300 mb-2">
                        📚 Legal Citations Used
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedTemplate.legal_citations.map((citation, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs font-semibold rounded"
                          >
                            {citation}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-12 text-center">
                <ScrollText className="mx-auto text-gray-300 dark:text-gray-600 mb-4" size={64} />
                <p className="text-gray-600 dark:text-gray-400">
                  Select a template from the left to view and customize
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 dark:bg-slate-800 rounded-lg p-6 border border-blue-200 dark:border-slate-700">
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-300 mb-3">
            📘 How to Use Appeal Templates
          </h3>
          <div className="text-xs text-blue-800 dark:text-blue-200 space-y-2">
            <p>1. <strong>Select Template:</strong> Choose the appropriate template based on your situation (no response, incomplete info, denial, etc.)</p>
            <p>2. <strong>Fill Details:</strong> Enter your personal information and RTI details in the form above</p>
            <p>3. <strong>Review:</strong> Check the preview to ensure all placeholders are filled correctly</p>
            <p>4. <strong>Copy or Download:</strong> Use the buttons to copy text or download as .txt file</p>
            <p>5. <strong>Submit:</strong> Send the appeal by registered post to the First Appellate Authority or Information Commission</p>
          </div>
        </div>
      </div>
    </div>
  )
}
