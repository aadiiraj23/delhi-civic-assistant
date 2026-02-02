import React from 'react'
import Chatbot from '../components/Chatbot'

export default function ChatbotPage() {
  return (
    <main className="flex-1 bg-background-light dark:bg-background-dark py-8 px-4 md:px-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-[#0d1b17] dark:text-white text-4xl font-black mb-2">
            Report an Issue
          </h1>
          <p className="text-[#4c9a80] text-lg">
            Describe your civic issue using voice or text - AI will automatically classify and submit it
          </p>
        </div>

        {/* Features Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-[#1e3a31] rounded-xl p-4 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">mic</span>
              </div>
              <h3 className="font-bold text-[#0d1b17] dark:text-white">Voice Input</h3>
            </div>
            <p className="text-sm text-[#4c9a80]">
              Speak naturally about the issue - works in English and Hindi
            </p>
          </div>
          
          <div className="bg-white dark:bg-[#1e3a31] rounded-xl p-4 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">psychology</span>
              </div>
              <h3 className="font-bold text-[#0d1b17] dark:text-white">AI Classification</h3>
            </div>
            <p className="text-sm text-[#4c9a80]">
              Automatically detects category, severity, and location
            </p>
          </div>
          
          <div className="bg-white dark:bg-[#1e3a31] rounded-xl p-4 border border-[#cfe7df] dark:border-[#2a5042]">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">rocket_launch</span>
              </div>
              <h3 className="font-bold text-[#0d1b17] dark:text-white">Quick Submit</h3>
            </div>
            <p className="text-sm text-[#4c9a80]">
              Review and submit in seconds - tracked in dashboard
            </p>
          </div>
        </div>

        {/* Chatbot Component */}
        <div className="h-[600px]">
          <Chatbot />
        </div>

        {/* Tips */}
        <div className="mt-6 bg-primary/5 rounded-xl p-4 border border-primary/20">
          <h4 className="font-bold text-[#0d1b17] dark:text-white mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">lightbulb</span>
            Tips for better results
          </h4>
          <ul className="space-y-1 text-sm text-[#4c9a80]">
            <li>• Be specific about the location (e.g., "near Connaught Place Metro Station")</li>
            <li>• Mention urgency level if the issue is critical</li>
            <li>• Describe what you see clearly (e.g., "overflowing garbage bin")</li>
            <li>• You can ask follow-up questions or provide more details</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
