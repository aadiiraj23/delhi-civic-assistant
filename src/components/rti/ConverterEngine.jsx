import React, { useState } from 'react'
import { Sparkles, Edit2, Trash2, Plus, RefreshCw, Zap, Scale } from 'lucide-react'

export default function ConverterEngine({ rtiApplication, setRtiApplication }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [editingIndex, setEditingIndex] = useState(null)
  const [editingText, setEditingText] = useState('')

  // AI Question Generation (Mock - can be replaced with actual AI API)
  const generateQuestions = async () => {
    if (!rtiApplication.plain_query.trim()) {
      alert('Please enter your query first')
      return
    }

    setIsGenerating(true)

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Generate questions based on query keywords and strategy
    const questions = generateSmartQuestions(
      rtiApplication.plain_query,
      rtiApplication.questioning_strategy
    )

    setRtiApplication(prev => ({
      ...prev,
      generated_questions: questions
    }))

    setIsGenerating(false)
  }

  const generateSmartQuestions = (query, strategy) => {
    const lowerQuery = query.toLowerCase()
    const questions = []
    
    // Extract key information from query
    const hasLocation = lowerQuery.match(/(?:in|at|near|of)\s+([A-Za-z\s]+(?:sector|area|locality|ward|zone|block)[\s\d]+)/i)
    const hasTimeframe = lowerQuery.match(/(\d+)\s*(months?|years?|days?|weeks?)/i)
    const location = hasLocation ? hasLocation[1].trim() : 'the specified location'
    const timeframe = hasTimeframe ? `${hasTimeframe[1]} ${hasTimeframe[2]}` : 'the mentioned period'

    // Context-aware question generation based on specific scenarios
    
    // GARBAGE/SANITATION QUERIES
    if (lowerQuery.match(/garbage|waste|sanitation|cleanliness|sweeping|trash|dustbin/)) {
      questions.push({
        question: `Please provide the schedule and routes for garbage collection in ${location}, including the frequency and timings as per approved sanitation plan.`,
        section: 'Section 4(1)(b)',
        rationale: 'Service Standards'
      })
      questions.push({
        question: `Kindly provide the list of complaints received regarding garbage collection in ${location} for the last ${timeframe}, along with action taken on each complaint.`,
        section: 'Section 4(1)(c)',
        rationale: 'Grievance Redressal'
      })
      questions.push({
        question: 'Please provide the name, designation, mobile number, and jurisdiction area of the Sanitary Inspector responsible for the mentioned area.',
        section: 'Section 4(1)(b)(iv)',
        rationale: 'Officer Accountability'
      })
      questions.push({
        question: 'Kindly provide details of penalty imposed, if any, on the contractor for non-collection or delayed collection of garbage in the specified area.',
        section: 'Section 4(1)(d)',
        rationale: 'Contractor Accountability'
      })
      if (strategy === 'aggressive') {
        questions.push({
          question: 'Please provide the vehicle tracking records (GPS data) of garbage collection vehicles assigned to this area for the last 30 days to verify scheduled visits.',
          section: 'Section 2(f)',
          rationale: 'Documentary Proof'
        })
      }
    }
    
    // ROAD/CONSTRUCTION/PUBLIC WORKS
    else if (lowerQuery.match(/road|construction|repair|pothole|footpath|pavement|bridge|drainage/)) {
      questions.push({
        question: `Please provide the complete details of the ${extractMainSubject(query)}, including: (a) Date of approval, (b) Sanctioned budget, (c) Name of contractor, (d) Scheduled completion date, (e) Current status.`,
        section: 'Section 4(1)(b)',
        rationale: 'Project Details'
      })
      questions.push({
        question: 'Kindly provide certified copies of: (a) Work order issued to contractor, (b) Technical approval drawings, (c) Quality inspection reports, (d) Progress payment bills.',
        section: 'Section 2(j)',
        rationale: 'Documentary Evidence'
      })
      questions.push({
        question: 'Please specify the reasons for delay beyond the stipulated completion date, as recorded in official files, along with names of responsible officials.',
        section: 'Section 4(1)(d)',
        rationale: 'Delay Justification'
      })
      questions.push({
        question: 'Kindly provide details of any penalty/liquidated damages imposed on the contractor for delay or substandard work.',
        section: 'Section 4(1)(c)',
        rationale: 'Contractual Enforcement'
      })
      if (strategy === 'aggressive') {
        questions.push({
          question: 'Please provide details of disciplinary or vigilance proceedings, if any, initiated against officials for lapses in project monitoring and quality control.',
          section: 'Section 4(1)(b)',
          rationale: 'Official Accountability'
        })
      }
    }
    
    // TENDER/PROCUREMENT QUERIES
    else if (lowerQuery.match(/tender|bid|contract|procurement|quotation|vendor|supplier/)) {
      questions.push({
        question: `Please provide complete tender documents for ${extractMainSubject(query)}, including: (a) Tender notice, (b) Technical specifications, (c) Eligibility criteria, (d) Financial terms.`,
        section: 'Section 4(1)(b)',
        rationale: 'Tender Transparency'
      })
      questions.push({
        question: 'Kindly provide the list of ALL bidders who submitted bids, their quoted amounts (item-wise), technical scores, and reasons for rejection of unsuccessful bids.',
        section: 'Section 4(1)(c)',
        rationale: 'Bid Evaluation'
      })
      questions.push({
        question: 'Please provide the composition of the Tender Evaluation Committee, including names, designations, and the evaluation criteria/scoring matrix used.',
        section: 'Section 4(1)(b)(vi)',
        rationale: 'Evaluation Process'
      })
      questions.push({
        question: 'Kindly provide details of any post-tender negotiations, amendments to original bid, or deviations from standard procedure, along with approval for such deviations.',
        section: 'Section 4(1)(d)',
        rationale: 'Procedural Compliance'
      })
      if (strategy === 'aggressive') {
        questions.push({
          question: 'Please provide details of past work experience and performance records of the selected contractor in similar projects undertaken for your department in the last 5 years.',
          section: 'Section 4(1)(b)',
          rationale: 'Contractor Track Record'
        })
      }
    }
    
    // FUND/BUDGET/FINANCIAL QUERIES
    else if (lowerQuery.match(/fund|budget|money|expenditure|payment|financial|allocation|grant/)) {
      questions.push({
        question: `Please provide the complete budget allocation and actual expenditure statement for ${extractMainSubject(query)}, in a detailed, head-wise format.`,
        section: 'Section 4(1)(b)(xi)',
        rationale: 'Budget Information'
      })
      questions.push({
        question: 'Kindly provide copies of: (a) Budget sanction order, (b) Fund release orders, (c) Utilization certificates, (d) Audit reports/objections, if any.',
        section: 'Section 4(1)(c)',
        rationale: 'Financial Documents'
      })
      questions.push({
        question: 'Please specify the names and designations of officers who approved expenditure at each level, along with dates of approval.',
        section: 'Section 4(1)(b)(vii)',
        rationale: 'Financial Approval Chain'
      })
      questions.push({
        question: 'Kindly provide details of any unspent balance, reasons for under-utilization, and the current status of lapsed/surrendered funds.',
        section: 'Section 4(1)(b)',
        rationale: 'Fund Utilization'
      })
      if (strategy === 'aggressive') {
        questions.push({
          question: 'Please provide copies of all audit objections, irregularities noted by CAG/internal audit, and action taken reports on financial discrepancies.',
          section: 'Section 4(1)(d)',
          rationale: 'Audit Compliance'
        })
      }
    }
    
    // APPLICATION/COMPLAINT TRACKING
    else if (lowerQuery.match(/application|complaint|grievance|petition|request|appeal|status/)) {
      questions.push({
        question: `Please provide the complete current status of my application/complaint filed on [date], including: (a) Current stage of processing, (b) Officer currently dealing with it, (c) Expected date of resolution.`,
        section: 'Section 2(f)',
        rationale: 'Information Held'
      })
      questions.push({
        question: 'Kindly provide a chronological history of the application showing: (a) Date received, (b) All departments/officers it was transferred to, (c) Actions taken at each stage, (d) Current location of file.',
        section: 'Section 4(1)(b)',
        rationale: 'Processing History'
      })
      questions.push({
        question: 'Please provide the name, designation, direct phone number, and email ID of the officer currently responsible for deciding/processing this application.',
        section: 'Section 4(1)(b)(iv)',
        rationale: 'Point of Contact'
      })
      questions.push({
        question: 'Kindly specify the prescribed timeline for disposal of such applications as per departmental norms, and reasons for any delay beyond that period.',
        section: 'Section 4(1)(b)(xiii)',
        rationale: 'Service Standards'
      })
      if (strategy === 'aggressive') {
        questions.push({
          question: 'Please provide copies of all internal file notings, remarks, and correspondence exchanged between officers regarding the disposal of this application.',
          section: 'Section 2(j)(i)',
          rationale: 'Complete File Records'
        })
      }
    }
    
    // PROPERTY TAX QUERIES
    else if (lowerQuery.match(/property tax|house tax|municipal tax|assessment|tax bill/)) {
      questions.push({
        question: `Please provide the detailed calculation sheet showing how the property tax for ${location} was computed, including: (a) Unit area rate, (b) Built-up area used, (c) Category factors applied.`,
        section: 'Section 4(1)(b)',
        rationale: 'Tax Computation'
      })
      questions.push({
        question: 'Kindly provide copies of: (a) Original property registration documents on record, (b) Site inspection report, (c) Photographs taken during inspection, (d) Measurement records.',
        section: 'Section 2(j)',
        rationale: 'Assessment Records'
      })
      questions.push({
        question: 'Please provide the name and designation of the Tax Assessor who conducted the inspection and assessed the property.',
        section: 'Section 4(1)(b)(iv)',
        rationale: 'Officer Details'
      })
      questions.push({
        question: 'Kindly provide details of any objections/appeals filed against the tax assessment, their current status, and the appellate authority\'s contact details.',
        section: 'Section 4(1)(b)',
        rationale: 'Grievance Mechanism'
      })
    }
    
    // PENSION/PF/SERVICE MATTERS
    else if (lowerQuery.match(/pension|pf|provident fund|retirement|gratuity|service record|employment/)) {
      questions.push({
        question: `Please provide the complete current status of my ${extractMainSubject(query)} application, including: (a) Date of receipt, (b) Current processing stage, (c) Documents pending, if any, (d) Expected date of settlement.`,
        section: 'Section 2(f)',
        rationale: 'Claim Status'
      })
      questions.push({
        question: 'Kindly provide certified copies of: (a) My complete service records, (b) Pension calculation worksheet, (c) Form submitted by me, (d) All documents on my personal file.',
        section: 'Section 2(j)',
        rationale: 'Service Documents'
      })
      questions.push({
        question: 'Please provide the name, designation, and contact details of the Pension Sanctioning Authority handling my case.',
        section: 'Section 4(1)(b)(iv)',
        rationale: 'Responsible Officer'
      })
      questions.push({
        question: 'Kindly specify the reasons for any delay in settlement of my claim beyond the prescribed timeline, and the current bottleneck in processing.',
        section: 'Section 4(1)(d)',
        rationale: 'Delay Reasons'
      })
    }
    
    // LAND/PROPERTY ALLOTMENT
    else if (lowerQuery.match(/land|plot|allotment|dda|flat|housing|property allocation/)) {
      questions.push({
        question: `Please provide complete details of ${extractMainSubject(query)}, including: (a) Scheme name and year, (b) Total applicants, (c) Selection criteria, (d) Draw results, (e) Allotment status.`,
        section: 'Section 4(1)(b)',
        rationale: 'Scheme Information'
      })
      questions.push({
        question: 'Kindly provide certified copies of: (a) My application form, (b) Allotment letter/rejection letter, (c) Payment receipts, (d) Correspondence exchanged.',
        section: 'Section 2(j)',
        rationale: 'Application Records'
      })
      questions.push({
        question: 'Please provide the current status of possession, pending formalities, and expected date of possession/registry of the allotted property.',
        section: 'Section 2(f)',
        rationale: 'Possession Status'
      })
      questions.push({
        question: 'Kindly provide details of the waiting list position (if applicable) and the criteria used for prioritization of allotments.',
        section: 'Section 4(1)(b)',
        rationale: 'Priority Matrix'
      })
    }
    
    // DEFAULT/GENERIC QUERIES
    else {
      questions.push({
        question: `Please provide all documents, files, and records held by your department relating to ${extractMainSubject(query)}.`,
        section: 'Section 2(f) & 2(j)',
        rationale: 'Complete Records'
      })
      questions.push({
        question: 'Kindly provide the names, designations, and contact details of all officers who dealt with this matter at any stage.',
        section: 'Section 4(1)(b)(iv)',
        rationale: 'Officer Information'
      })
      questions.push({
        question: 'Please specify the current status, actions taken so far, and the expected timeline for completion/resolution of this matter.',
        section: 'Section 4(1)(b)',
        rationale: 'Status Update'
      })
      questions.push({
        question: 'Kindly provide details of any norms, procedures, or guidelines applicable to this matter, along with copies of relevant circulars/orders.',
        section: 'Section 4(1)(b)(xiii)',
        rationale: 'Applicable Norms'
      })
    }

    // Add aggressive questions if strategy selected
    if (strategy === 'aggressive') {
      questions.push({
        question: 'Please provide complete internal file notings, remarks, and all inter-departmental correspondence exchanged in relation to this matter.',
        section: 'Section 2(j)(i)',
        rationale: 'Internal Communications'
      })
      questions.push({
        question: 'Kindly specify if any Show Cause Notice, charge sheet, or disciplinary proceedings have been initiated against any official for lapses/delays in this matter, and provide complete details.',
        section: 'Section 4(1)(b)',
        rationale: 'Accountability Action'
      })
    }

    // Limit questions based on strategy
    const maxQuestions = strategy === 'aggressive' ? 7 : 5
    return questions.slice(0, maxQuestions)
  }

  const extractMainSubject = (query) => {
    // Extract the main subject from the query
    const words = query.split(' ')
    if (words.length > 15) {
      return words.slice(0, 15).join(' ') + '...'
    }
    return query
  }

  const handleEditQuestion = (index) => {
    setEditingIndex(index)
    setEditingText(rtiApplication.generated_questions[index].question)
  }

  const saveEditedQuestion = (index) => {
    const updatedQuestions = [...rtiApplication.generated_questions]
    updatedQuestions[index].question = editingText
    setRtiApplication(prev => ({
      ...prev,
      generated_questions: updatedQuestions
    }))
    setEditingIndex(null)
  }

  const deleteQuestion = (index) => {
    const updatedQuestions = rtiApplication.generated_questions.filter((_, i) => i !== index)
    setRtiApplication(prev => ({
      ...prev,
      generated_questions: updatedQuestions
    }))
  }

  const addCustomQuestion = () => {
    const newQuestion = {
      question: 'Enter your custom question here...',
      section: 'Section 6(1)',
      rationale: 'Custom Query'
    }
    setRtiApplication(prev => ({
      ...prev,
      generated_questions: [...prev.generated_questions, newQuestion]
    }))
    setEditingIndex(rtiApplication.generated_questions.length)
    setEditingText(newQuestion.question)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* LEFT PANEL: Plain Language Query */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Sparkles className="text-indigo-600" size={24} />
            Plain Language Query
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setRtiApplication(prev => ({
                ...prev,
                questioning_strategy: prev.questioning_strategy === 'standard' ? 'aggressive' : 'standard'
              }))}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
                rtiApplication.questioning_strategy === 'aggressive'
                  ? 'bg-red-600 text-white'
                  : 'bg-blue-600 text-white'
              }`}
            >
              {rtiApplication.questioning_strategy === 'aggressive' ? (
                <><Zap size={14} /> Aggressive</>
              ) : (
                <><Scale size={14} /> Standard</>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            Describe your query in plain language. The AI will convert it into legally compliant RTI questions.
          </p>

          <textarea
            value={rtiApplication.plain_query}
            onChange={(e) => setRtiApplication(prev => ({ ...prev, plain_query: e.target.value }))}
            placeholder="e.g., 'I want to know why the road repair work in Sector 4, Noida has been stalled for 6 months despite the tender being approved. I also want to know who is the responsible officer.'"
            className="flex-1 w-full p-4 border-2 border-gray-300 dark:border-slate-600 rounded-lg focus:border-indigo-500 focus:outline-none dark:bg-slate-700 dark:text-white resize-none text-sm leading-relaxed"
            rows={10}
          />

          <div className="mt-4 p-4 bg-blue-50 dark:bg-slate-700/50 rounded-lg border border-blue-200 dark:border-slate-600">
            <h3 className="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-2">💡 PRO TIPS:</h3>
            <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1.5">
              <li>• Be specific: Include locations, dates, and file numbers if known</li>
              <li>• Multiple issues: List all points you want clarity on</li>
              <li>• <span className="font-semibold">Standard Mode:</span> Polite, formal questions (recommended for first-time filers)</li>
              <li>• <span className="font-semibold">Aggressive Mode:</span> Pointed questions demanding accountability (for unresponsive departments)</li>
            </ul>
          </div>

          <button
            onClick={generateQuestions}
            disabled={isGenerating || !rtiApplication.plain_query.trim()}
            className={`mt-4 w-full py-3.5 rounded-lg font-bold text-white transition flex items-center justify-center gap-2 ${
              isGenerating || !rtiApplication.plain_query.trim()
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg'
            }`}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="animate-spin" size={20} />
                Generating Legal Questions...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                ✨ Convert to RTI Questions
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: AI Thought Process */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-700 rounded-xl shadow-lg p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Scale className="text-purple-600" size={24} />
            AI Thought Process
          </h2>
          {rtiApplication.generated_questions.length > 0 && (
            <button
              onClick={addCustomQuestion}
              className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition flex items-center gap-1"
            >
              <Plus size={14} />
              Add Custom
            </button>
          )}
        </div>

        {rtiApplication.generated_questions.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <Sparkles size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-sm">Your AI-generated legal questions will appear here</p>
              <p className="text-xs mt-2 opacity-70">Each question will have a legal citation and rationale</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3">
            <div className="mb-3 p-3 bg-white/60 dark:bg-slate-900/40 rounded-lg border border-indigo-200 dark:border-slate-600">
              <p className="text-xs text-gray-700 dark:text-gray-300">
                <span className="font-semibold">{rtiApplication.generated_questions.length} Questions Generated</span> 
                {' '}using <span className="font-semibold capitalize">{rtiApplication.questioning_strategy}</span> strategy
              </p>
            </div>

            {rtiApplication.generated_questions.map((item, index) => (
              <div
                key={index}
                className="bg-white dark:bg-slate-800 rounded-lg p-4 shadow-md border border-gray-200 dark:border-slate-700 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold rounded">
                    {item.section}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditQuestion(index)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded transition"
                      title="Edit Question"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => deleteQuestion(index)}
                      className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-slate-700 rounded transition"
                      title="Delete Question"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {editingIndex === index ? (
                  <div>
                    <textarea
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded text-sm dark:bg-slate-700 dark:text-white"
                      rows={3}
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => saveEditedQuestion(index)}
                        className="px-3 py-1 bg-green-600 text-white rounded text-xs font-semibold hover:bg-green-700 transition"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingIndex(null)}
                        className="px-3 py-1 bg-gray-400 text-white rounded text-xs font-semibold hover:bg-gray-500 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed mb-2">
                      {item.question}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                      <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded font-medium">
                        {item.rationale}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {rtiApplication.generated_questions.length > 0 && (
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-xs text-green-800 dark:text-green-300">
              <span className="font-semibold">✓ Ready to proceed:</span> You can edit any question above or move to the next stage to identify the correct PIO.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
