import React from 'react'

const authorities = [
  {
    name: 'Delhi Jal Board (DJB)',
    icon: 'water_drop',
    color: 'blue',
    location: 'All Delhi Zones (Main: Jhandewalan)',
    phone: '1916 / 011-23512345',
    email: 'nodal.djb@delhi.gov.in',
    website: 'www.delhijalboard.nic.in'
  },
  {
    name: 'MCD - Waste Management',
    icon: 'delete_sweep',
    color: 'orange',
    location: 'Central Delhi (Minto Road)',
    phone: '011-23220010',
    email: 'waste.mcd@nic.in',
    website: 'mcdonline.nic.in'
  },
  {
    name: 'DPCC (Pollution Control)',
    icon: 'air',
    color: 'teal',
    location: 'Kashmere Gate, ISBT',
    phone: '011-23860358',
    email: 'msdpcc@nic.in',
    website: 'dpcc.delhigovt.nic.in'
  },
  {
    name: 'BSES Rajdhani Power',
    icon: 'electric_bolt',
    color: 'yellow',
    location: 'South & West Delhi',
    phone: '19123 / 39999707',
    email: 'brpl.customercare@relianceada.com',
    website: 'bsesdelhi.com'
  }
]

export default function AuthorityDirectory() {
  return (
    <main className="flex flex-1 justify-center py-8 px-4 sm:px-10 lg:px-20 bg-background-light dark:bg-background-dark">
      <div className="flex flex-col max-w-[1200px] flex-1 gap-6">
        {/* Page Heading */}
        <div className="flex flex-wrap justify-between items-end gap-3 p-4 bg-white dark:bg-background-dark/50 rounded-xl border border-[#cfe7df] dark:border-primary/10">
          <div className="flex min-w-72 flex-col gap-2">
            <h1 className="text-[#0d1b17] dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
              Authority Directory
            </h1>
            <p className="text-[#4c9a80] dark:text-primary/70 text-base font-normal leading-normal">
              Find and contact Delhi's civic bodies and local officials instantly.
            </p>
          </div>
          <a href="tel:1916" className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-primary text-white text-base font-bold transition-transform hover:scale-105">
            <span className="material-symbols-outlined mr-2">emergency_share</span>
            <span className="truncate">Quick Helpline: 1916</span>
          </a>
        </div>

        {/* Authority Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {authorities.map((auth, idx) => (
            <div key={idx} className="bg-white dark:bg-background-dark/50 rounded-xl border border-[#cfe7df] dark:border-primary/10 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex gap-3">
                  <div className={`w-12 h-12 rounded-lg bg-${auth.color}-100 flex items-center justify-center text-${auth.color}-600`}>
                    <span className="material-symbols-outlined text-3xl">{auth.icon}</span>
                  </div>
                  <div>
                    <h4 className="text-[#0d1b17] dark:text-white font-bold text-lg">{auth.name}</h4>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
              <div className="space-y-2 py-2">
                <div className="flex items-center gap-3 text-sm text-[#4c9a80]">
                  <span className="material-symbols-outlined text-lg">location_on</span>
                  <span className="text-[#0d1b17] dark:text-white">{auth.location}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#4c9a80]">
                  <span className="material-symbols-outlined text-lg">call</span>
                  <span className="text-[#0d1b17] dark:text-white font-medium">{auth.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#4c9a80]">
                  <span className="material-symbols-outlined text-lg">mail</span>
                  <span className="text-[#0d1b17] dark:text-white">{auth.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#4c9a80]">
                  <span className="material-symbols-outlined text-lg">language</span>
                  <a className="text-primary hover:underline" href={`https://${auth.website}`} target="_blank" rel="noopener noreferrer">
                    {auth.website}
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-[#e7f3ef] dark:border-primary/10">
                <a href={`tel:${auth.phone.split(' / ')[0]}`} className="flex items-center justify-center gap-2 h-10 rounded-lg bg-primary text-white text-sm font-bold">
                  <span className="material-symbols-outlined text-lg">call</span> Call
                </a>
                <a href={`mailto:${auth.email}`} className="flex items-center justify-center gap-2 h-10 rounded-lg bg-[#e7f3ef] dark:bg-primary/20 text-[#0d1b17] dark:text-white text-sm font-bold">
                  <span className="material-symbols-outlined text-lg">mail</span> Email
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
