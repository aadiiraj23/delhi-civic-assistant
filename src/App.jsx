import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import CommunityMap from './pages/CommunityMap'
import Dashboard from './pages/Dashboard'
import AuthorityDirectory from './pages/AuthorityDirectory'
import AuthorityDashboard from './pages/AuthorityDashboard'
import AuthPage from './pages/AuthPage'
import ChatbotPage from './pages/ChatbotPage'
import Profile from './pages/Profile'
import TrackIssue from './pages/TrackIssue'
import RewardsMarketplace from './pages/RewardsMarketplace'
import RTIFilingWizard from './pages/RTIFilingWizard'
import RTITrackingDashboard from './pages/RTITrackingDashboard'
import PIODirectory from './pages/PIODirectory'
import AppealTemplates from './pages/AppealTemplates'
// Note: ReportIssue has been replaced by ChatbotPage - both /report and /chatbot routes now use AI chatbot

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark">
        <Header />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/report" element={
            <ProtectedRoute>
              <ChatbotPage />
            </ProtectedRoute>
          } />
          <Route path="/chatbot" element={
            <ProtectedRoute>
              <ChatbotPage />
            </ProtectedRoute>
          } />
          <Route path="/map" element={
            <ProtectedRoute>
              <CommunityMap />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/directory" element={
            <ProtectedRoute>
              <AuthorityDirectory />
            </ProtectedRoute>
          } />
          <Route path="/authority" element={
            <ProtectedRoute>
              <AuthorityDashboard />
            </ProtectedRoute>
          } />
          <Route path="/rewards" element={<RewardsMarketplace />} />
          <Route path="/track/:complaintId" element={<TrackIssue />} />
          <Route path="/rti" element={
            <ProtectedRoute>
              <RTIFilingWizard />
            </ProtectedRoute>
          } />
          <Route path="/rti/dashboard" element={
            <ProtectedRoute>
              <RTITrackingDashboard />
            </ProtectedRoute>
          } />
          <Route path="/rti/directory" element={
            <ProtectedRoute>
              <PIODirectory />
            </ProtectedRoute>
          } />
          <Route path="/rti/appeals" element={
            <ProtectedRoute>
              <AppealTemplates />
            </ProtectedRoute>
          } />
        </Routes>
        <Footer />
      </div>
    </Router>
  )
}
