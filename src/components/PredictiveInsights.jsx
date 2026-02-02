import { useState, useEffect } from 'react'
import { 
  generatePredictiveInsights, 
  getPredictionIcon, 
  getSeverityColor, 
  getAlertColor,
  getAlertIcon 
} from '../services/predictiveService'

export default function PredictiveInsights({ issues }) {
  const [predictions, setPredictions] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('seasonal') // seasonal, alerts, preventive

  useEffect(() => {
    loadPredictions()
  }, [issues])

  async function loadPredictions() {
    setLoading(true)
    try {
      const insights = await generatePredictiveInsights(issues)
      setPredictions(insights)
    } catch (error) {
      console.error('Failed to load predictions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] p-8">
        <div className="flex flex-col items-center justify-center">
          <div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[#4c9a80]">Analyzing patterns...</p>
        </div>
      </div>
    )
  }

  if (!predictions) {
    return null
  }

  return (
    <div className="bg-white dark:bg-[#0a1511] rounded-xl border border-[#cfe7df] dark:border-[#1e3a30] overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-[#cfe7df] dark:border-[#1e3a30]">
        <div className="flex items-center gap-3 mb-2">
          <span className="material-symbols-outlined text-primary text-2xl">insights</span>
          <h3 className="text-[#0d1b17] dark:text-white text-xl font-bold">Predictive Insights</h3>
        </div>
        <p className="text-[#4c9a80] text-sm">AI-powered predictions based on historical data and seasonal patterns</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#cfe7df] dark:border-[#1e3a30]">
        <button
          onClick={() => setActiveTab('seasonal')}
          className={`flex-1 px-6 py-4 font-bold transition-colors flex items-center justify-center gap-2 ${
            activeTab === 'seasonal'
              ? 'bg-primary/10 text-primary border-b-2 border-primary'
              : 'text-[#4c9a80] hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31]/30'
          }`}
        >
          <span className="material-symbols-outlined text-lg">calendar_month</span>
          Seasonal
          <span className="size-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center">
            {predictions.seasonal?.length || 0}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={`flex-1 px-6 py-4 font-bold transition-colors flex items-center justify-center gap-2 ${
            activeTab === 'alerts'
              ? 'bg-primary/10 text-primary border-b-2 border-primary'
              : 'text-[#4c9a80] hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31]/30'
          }`}
        >
          <span className="material-symbols-outlined text-lg">notification_important</span>
          Alerts
          <span className="size-6 rounded-full bg-red-500/20 text-red-600 text-xs flex items-center justify-center">
            {predictions.alerts?.length || 0}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('preventive')}
          className={`flex-1 px-6 py-4 font-bold transition-colors flex items-center justify-center gap-2 ${
            activeTab === 'preventive'
              ? 'bg-primary/10 text-primary border-b-2 border-primary'
              : 'text-[#4c9a80] hover:bg-[#f8fcfa] dark:hover:bg-[#1e3a31]/30'
          }`}
        >
          <span className="material-symbols-outlined text-lg">health_and_safety</span>
          Actions
          <span className="size-6 rounded-full bg-green-500/20 text-green-600 text-xs flex items-center justify-center">
            {predictions.preventive?.length || 0}
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Seasonal Predictions */}
        {activeTab === 'seasonal' && (
          <div className="space-y-4">
            {predictions.seasonal?.map((prediction, index) => (
              <div
                key={index}
                className="bg-[#f8fcfa] dark:bg-[#1e3a31]/30 rounded-xl p-5 border border-[#cfe7df] dark:border-[#1e3a30] hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className={`size-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    prediction.severity === 'urgent' ? 'bg-red-100 dark:bg-red-900/20' : 'bg-primary/10'
                  }`}>
                    <span className={`material-symbols-outlined text-2xl ${
                      prediction.severity === 'urgent' ? 'text-red-600' : 'text-primary'
                    }`}>
                      {getPredictionIcon(prediction.category)}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-[#0d1b17] dark:text-white font-bold text-lg">
                        {prediction.title}
                      </h4>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full border ${getSeverityColor(prediction.severity)}`}>
                        {prediction.severity.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-[#4c9a80] text-sm mb-3 leading-relaxed">
                      {prediction.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-[#4c9a80]">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">schedule</span>
                        {prediction.timeframe}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">category</span>
                        {prediction.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {(!predictions.seasonal || predictions.seasonal.length === 0) && (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">check_circle</span>
                <p className="text-[#4c9a80]">No immediate seasonal concerns predicted</p>
              </div>
            )}
          </div>
        )}

        {/* Alerts */}
        {activeTab === 'alerts' && (
          <div className="space-y-4">
            {predictions.alerts?.map((alert, index) => (
              <div
                key={index}
                className={`rounded-xl p-5 border ${getAlertColor(alert.priority)}`}
              >
                <div className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-3xl flex-shrink-0">
                    {getAlertIcon(alert.icon)}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-bold text-lg">
                        {alert.title}
                      </h4>
                      <span className="text-xs font-bold uppercase">
                        {alert.priority} Priority
                      </span>
                    </div>
                    
                    <p className="text-sm leading-relaxed opacity-90">
                      {alert.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {(!predictions.alerts || predictions.alerts.length === 0) && (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">check_circle</span>
                <p className="text-[#4c9a80]">No active alerts at the moment</p>
              </div>
            )}
          </div>
        )}

        {/* Preventive Actions */}
        {activeTab === 'preventive' && (
          <div className="space-y-4">
            {predictions.preventive?.map((action, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/10 dark:to-blue-900/10 rounded-xl p-5 border border-green-200 dark:border-green-800/30 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="size-12 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-2xl text-green-600">
                      {getPredictionIcon(action.category)}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[#0d1b17] dark:text-white font-bold text-lg mb-2">
                      {action.title}
                    </h4>
                    
                    <p className="text-[#4c9a80] text-sm mb-3 leading-relaxed">
                      {action.description}
                    </p>
                    
                    <div className="bg-white/50 dark:bg-black/20 rounded-lg p-3 border border-green-200/50 dark:border-green-800/20">
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-green-600 text-sm mt-0.5">emoji_events</span>
                        <div>
                          <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-1">Expected Impact:</p>
                          <p className="text-xs text-[#4c9a80]">{action.impact}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {(!predictions.preventive || predictions.preventive.length === 0) && (
              <div className="text-center py-8">
                <span className="material-symbols-outlined text-[#4c9a80] text-5xl mb-2">check_circle</span>
                <p className="text-[#4c9a80]">No preventive actions needed right now</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 bg-[#f8fcfa] dark:bg-[#1e3a31]/30 border-t border-[#cfe7df] dark:border-[#1e3a30]">
        <div className="flex items-center justify-between text-xs text-[#4c9a80]">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">auto_awesome</span>
            Powered by AI Analysis
          </span>
          <button
            onClick={loadPredictions}
            className="flex items-center gap-1 hover:text-primary transition-colors font-bold"
          >
            <span className="material-symbols-outlined text-sm">refresh</span>
            Refresh Predictions
          </button>
        </div>
      </div>
    </div>
  )
}
