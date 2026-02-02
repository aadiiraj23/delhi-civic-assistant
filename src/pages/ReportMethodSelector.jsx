import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function ReportMethodSelector() {
  const navigate = useNavigate()
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_BOT_NUMBER || '+14155238886'
  const message = encodeURIComponent('Hi, I want to report a civic issue')
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${message}`

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-[#0d1b17] dark:text-white mb-4">
            How would you like to report?
          </h1>
          <p className="text-[#4c9a80] text-lg">
            Choose your preferred method - both are quick and easy!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* WhatsApp Option */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative bg-white dark:bg-[#0a1511] rounded-2xl p-8 border-2 border-[#cfe7df] dark:border-[#1e3a30] hover:border-[#25D366] hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            {/* Badge */}
            <div className="absolute -top-3 -right-3 bg-[#25D366] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
              Most Popular! 🔥
            </div>

            <div className="flex flex-col items-center text-center">
              {/* WhatsApp Icon */}
              <div className="bg-[#25D366] p-6 rounded-full mb-6 group-hover:scale-110 transition-transform">
                <svg
                  className="w-16 h-16 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </div>

              <h2 className="text-2xl font-black text-[#0d1b17] dark:text-white mb-3">
                Report via WhatsApp
              </h2>

              <p className="text-[#4c9a80] mb-6 text-sm">
                Send a photo to WhatsApp - no app download needed!
              </p>

              {/* Features */}
              <div className="space-y-3 mb-6 text-left w-full">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#25D366]">check_circle</span>
                  <span className="text-sm text-[#4c9a80]">No app installation required</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#25D366]">speed</span>
                  <span className="text-sm text-[#4c9a80]">Report in under 30 seconds</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#25D366]">photo_camera</span>
                  <span className="text-sm text-[#4c9a80]">Send photos directly</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#25D366]">notifications</span>
                  <span className="text-sm text-[#4c9a80]">Get updates on WhatsApp</span>
                </div>
              </div>

              <div className="w-full bg-[#25D366] text-white px-6 py-3 rounded-lg font-bold group-hover:bg-[#20BA5A] transition-colors">
                Open WhatsApp →
              </div>
            </div>
          </a>

          {/* Web Form Option */}
          <button
            onClick={() => navigate('/report')}
            className="group relative bg-white dark:bg-[#0a1511] rounded-2xl p-8 border-2 border-[#cfe7df] dark:border-[#1e3a30] hover:border-primary hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <div className="flex flex-col items-center text-center">
              {/* Web Icon */}
              <div className="bg-primary p-6 rounded-full mb-6 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-white text-6xl">
                  web
                </span>
              </div>

              <h2 className="text-2xl font-black text-[#0d1b17] dark:text-white mb-3">
                Report via Website
              </h2>

              <p className="text-[#4c9a80] mb-6 text-sm">
                Use our comprehensive web form with all features
              </p>

              {/* Features */}
              <div className="space-y-3 mb-6 text-left w-full">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">dashboard</span>
                  <span className="text-sm text-[#4c9a80]">Full dashboard access</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">map</span>
                  <span className="text-sm text-[#4c9a80]">View community map</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">voice_selection</span>
                  <span className="text-sm text-[#4c9a80]">Voice input available</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">analytics</span>
                  <span className="text-sm text-[#4c9a80]">Track all your reports</span>
                </div>
              </div>

              <div className="w-full bg-primary text-white px-6 py-3 rounded-lg font-bold group-hover:bg-primary/90 transition-colors">
                Continue to Form →
              </div>
            </div>
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-3">
            <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              Both methods create the same complaint. Choose what's convenient for you!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
