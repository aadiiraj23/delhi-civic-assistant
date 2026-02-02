import React from 'react'

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-background-dark border-t border-[#cfe7df] dark:border-[#1e3a31] py-12 px-10">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="size-6 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M13.8261 17.4264C16.7203 18.1174 20.2244 18.5217 24 18.5217C27.7756 18.5217 31.2797 18.1174 34.1739 17.4264C36.9144 16.7722 39.9967 15.2331 41.3563 14.1648L24.8486 40.6391C24.4571 41.267 23.5429 41.267 23.1514 40.6391L6.64374 14.1648C8.00331 15.2331 11.0856 16.7722 13.8261 17.4264Z" fill="currentColor"></path>
              </svg>
            </div>
            <h3 className="text-[#0d1b17] dark:text-white font-black text-xl">Delhi Civic Assistant</h3>
          </div>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm font-medium">
            A collaborative platform for the citizens of Delhi and urban governance to build a sustainable and livable city for future generations.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <h4 className="text-[#0d1b17] dark:text-white font-bold text-sm uppercase tracking-widest">Resources</h4>
          <a className="text-gray-500 dark:text-gray-400 hover:text-primary text-sm font-semibold" href="#">User Manual</a>
          <a className="text-gray-500 dark:text-gray-400 hover:text-primary text-sm font-semibold" href="#">API Documentation</a>
          <a className="text-gray-500 dark:text-gray-400 hover:text-primary text-sm font-semibold" href="#">Privacy Policy</a>
        </div>
        <div className="flex flex-col gap-4">
          <h4 className="text-[#0d1b17] dark:text-white font-bold text-sm uppercase tracking-widest">Contact</h4>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">123, Civic Center, Minto Road</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">New Delhi, 110002</p>
          <p className="text-primary font-bold text-sm">support@delhicivic.in</p>
        </div>
      </div>
      <div className="max-w-[1280px] mx-auto mt-12 pt-8 border-t border-[#cfe7df] dark:border-[#1e3a31] flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-gray-400 text-xs font-bold">© 2024 Delhi Civic Assistant. All rights reserved.</p>
      </div>
    </footer>
  )
}
