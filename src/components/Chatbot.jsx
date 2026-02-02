import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { analyzeIssueWithAI, generateAIResponse } from '../lib/geminiClient'

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your Delhi Civic Assistant. 👋\n\nDescribe any civic issue you\'re facing - like garbage collection, water supply, power cuts, road damage, or pollution.\n\n💡 Tips:\n• Click 📍 to share your exact GPS location\n• Use 🎤 for voice input\n• Add 📷 photos for better evidence\n\nStart by clicking the GPS button or describing your issue!' }
  ])
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [extractedData, setExtractedData] = useState(null)
  const [conversationContext, setConversationContext] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const messagesEndRef = useRef(null)
  const recognitionRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-IN'

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      recognitionRef.current?.start()
      setIsListening(true)
    }
  }

  const getAuthorityInfo = (category) => {
    const authorities = {
      waste: {
        name: 'Municipal Corporation of Delhi (MCD)',
        helpline: '1800-11-6688',
        email: 'mcdcomplaints@delhi.gov.in',
        guidance: 'Document the location with photos. Report overflowing bins, illegal dumping, or lack of collection services.'
      },
      water: {
        name: 'Delhi Jal Board (DJB)',
        helpline: '1916',
        email: 'customer@delhijalboard.nic.in',
        guidance: 'Note the time and frequency of supply issues. Report leaks, water quality problems, or supply disruptions.'
      },
      electricity: {
        name: 'BSES / TATA Power DDL',
        helpline: '19123 (BSES) / 19124 (Tata)',
        email: 'care@bsesdelhi.com',
        guidance: 'Note your consumer number. Report power outages, billing issues, or safety hazards like exposed wires.'
      },
      roads: {
        name: 'Public Works Department (PWD)',
        helpline: '1800-11-4770',
        email: 'secypwd@nic.in',
        guidance: 'Mark exact location of potholes, damaged pavements, or traffic signal issues. Include nearby landmarks.'
      },
      air: {
        name: 'Delhi Pollution Control Committee',
        helpline: '1800-11-0059',
        email: 'dpcc@nic.in',
        guidance: 'Report industrial emissions, construction dust, or open burning with time and location details.'
      },
      other: {
        name: 'Delhi Govt Helpline',
        helpline: '1031',
        email: 'cm@delhi.gov.in',
        guidance: 'Provide detailed description of the civic issue. We\'ll help route it to the appropriate department.'
      }
    }
    return authorities[category] || authorities.other
  }

  const classifyIssue = (text) => {
    const lowerText = text.toLowerCase()
    
    // Category classification
    let category = 'other'
    let severity = 'medium'
    
    if (lowerText.match(/garbage|waste|trash|dump|litter|bin|sanitation|clean|sweeper/)) {
      category = 'waste'
    } else if (lowerText.match(/water|leak|pipe|supply|tap|drainage|sewage|jal|tanker/)) {
      category = 'water'
    } else if (lowerText.match(/light|electricity|power|street.*light|lamp|electric|bijli|current/)) {
      category = 'electricity'
    } else if (lowerText.match(/road|pothole|street|path|pavement|traffic|signal|sadak/)) {
      category = 'roads'
    } else if (lowerText.match(/air|pollution|smoke|dust|aqi|quality|emission|smog/)) {
      category = 'air'
    }

    // Severity classification
    if (lowerText.match(/urgent|emergency|dangerous|hazard|severe|critical|immediately|turant/)) {
      severity = 'urgent'
    } else if (lowerText.match(/big|large|serious|major|important|bad|bahut/)) {
      severity = 'high'
    } else if (lowerText.match(/small|minor|little|thoda/)) {
      severity = 'low'
    }

    // Extract location (simple pattern matching)
    const locationPatterns = [
      /(?:in|at|near|around|on|mein)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+(?:Road|Street|Market|Colony|Sector|Block|Area|Park|Nagar|Vihar|Metro|Station))?(?:\s+\d+)?)/i,
      /([A-Z][a-z]+\s+(?:Sector|Block|Colony|Market|Road|Street|Area|Park|Nagar|Vihar|Metro)\s*\d*)/i,
      /(Dwarka|Rohini|Hauz Khas|Connaught Place|Saket|Vasant Kunj|Noida|Gurgaon|Faridabad)(?:\s+Sector\s+\d+)?/i,
    ]
    
    let location = ''
    for (const pattern of locationPatterns) {
      const match = text.match(pattern)
      if (match) {
        location = match[1] || match[0]
        location = location.trim()
        break
      }
    }

    return { category, severity, location }
  }

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setIsProcessing(true)

    const userInput = input.trim()
    setInput('')

    try {
      // Check for greetings or non-issue messages
      const greetings = /^(hi|hello|hey|namaste|hola|good morning|good evening|help|hii|hellO)$/i
      if (greetings.test(userInput)) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Hi there! 👋 I\'m here to help you report civic issues.\n\nPlease describe the problem you\'re facing. For example:\n• "Garbage not collected in Hauz Khas"\n• "Street light not working in Dwarka Sector 10"\n• "Water pipe leaking near Connaught Place"'
        }])
        setIsProcessing(false)
        return
      }

      // If we have context (user provided location after initial issue)
      let fullInput = userInput
      let category, severity, location, guidance
      let aiAnalysis = null
      
      if (conversationContext) {
        // User is providing location for previous issue
        fullInput = `${conversationContext.description} at ${userInput}`
        category = conversationContext.category
        severity = conversationContext.severity
        location = userInput // Directly use the user's input as location
        guidance = null
        
        // Clear context
        setConversationContext(null)
      } else {
        // New issue - analyze from scratch
        try {
          // Try AI analysis first
          aiAnalysis = await analyzeIssueWithAI(fullInput)
          
          if (aiAnalysis && aiAnalysis.category) {
            // Use AI results
            ({ category, severity, location } = aiAnalysis)
            guidance = aiAnalysis.guidance
          } else {
            // Fallback to keyword-based classification
            const result = classifyIssue(fullInput)
            category = result.category
            severity = result.severity
            location = result.location
            guidance = null
          }
        } catch (aiError) {
          console.error('AI analysis failed, using fallback:', aiError)
          // Fallback to keyword-based classification
          const result = classifyIssue(fullInput)
          category = result.category
          severity = result.severity
          location = result.location
          guidance = null
        }
      }

      const authority = getAuthorityInfo(category)

      // Generate AI response or use template
      let responseText
      if (aiAnalysis && !conversationContext) {
        const aiResponse = await generateAIResponse(fullInput, {
          category,
          severity,
          location,
          authority: authority.name,
          helpline: authority.helpline,
          email: authority.email
        })
        
        responseText = aiResponse || `I've identified this as a ${category.toUpperCase()} issue${severity === 'urgent' ? ' marked as URGENT ⚠️' : ''}.${location ? `\n📍 Location: ${location}` : ''}`
      } else {
        responseText = `I've identified this as a ${category.toUpperCase()} issue${severity === 'urgent' ? ' marked as URGENT ⚠️' : ''}.${location ? `\n📍 Location: ${location}` : ''}`
      }

      // Add authority information
      const fullResponse = `${responseText}\n\n🎯 Actionable Guidance:\n${guidance || authority.guidance}\n\n🏛️ Responsible Authority:\n${authority.name}\n📞 Helpline: ${authority.helpline}\n📧 Email: ${authority.email}`

      const response = {
        role: 'assistant',
        content: fullResponse
      }

      setMessages(prev => [...prev, response])

      // Extract issue data
      const issueData = {
        description: fullInput,
        category,
        severity,
        location: location || 'Location not specified',
        authority: authority.name,
        helpline: authority.helpline,
        confidence: location ? 0.85 : 0.6
      }

      setExtractedData(issueData)

      // Always ask for location confirmation after describing issue
      setTimeout(() => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: '📍 **Next Step: Set Location**\n\nClick the 📍 location button below to:\n• Use your current GPS location (most accurate)\n• Search for any area in Delhi\n• Select from popular locations\n\nOnce location is set, you can submit your issue!'
        }])
      }, 1500)
    } catch (error) {
      console.error('Error processing message:', error)
      console.error('Error stack:', error.stack)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Sorry, I encountered an error processing your request.\n\nPlease try describing your civic issue in a simple way:\n• "Garbage not collected in [area]"\n• "Water leaking in [area]"\n• "Street light broken in [area]"'
      }])
    }

    setIsProcessing(false)
  }

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: '❌ Image too large. Please upload an image under 5MB.'
        }])
        return
      }
      
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Geolocation is not supported by your browser. Please type your location manually.'
      }])
      return
    }

    setIsGettingLocation(true)
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: '📍 Getting your current location...'
    }])

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        
        // Reverse geocode to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          )
          const data = await response.json()
          
          const locationName = data.display_name || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          const suburb = data.address?.suburb || data.address?.neighbourhood || data.address?.road || ''
          const city = data.address?.city || data.address?.state_district || 'Delhi'
          
          const shortLocation = suburb ? `${suburb}, ${city}` : locationName.split(',').slice(0, 3).join(',')
          
          setUserLocation({
            latitude,
            longitude,
            name: shortLocation
          })

          setMessages(prev => {
            const filtered = prev.filter(m => m.content !== '📍 Getting your current location...')
            return [...filtered, {
              role: 'assistant',
              content: `✅ **Location Detected!**\n📍 ${shortLocation}\n\n${extractedData ? '✨ Perfect! Now click **"Submit Issue"** below to report this to the authorities.' : 'Now, please describe the civic issue you want to report.'}`
            }]
          })
        } catch (error) {
          console.error('Geocoding error:', error)
          setUserLocation({
            latitude,
            longitude,
            name: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          })
          
          setMessages(prev => {
            const filtered = prev.filter(m => m.content !== '📍 Getting your current location...')
            return [...filtered, {
              role: 'assistant',
              content: `✅ **Location Captured!**\n📍 Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}\n\n${extractedData ? '✨ Perfect! Click **"Submit Issue"** to send your report.' : 'Now, describe the civic issue at this location.'}`
            }]
          })
        }
        
        setIsGettingLocation(false)
      },
      (error) => {
        console.error('Geolocation error:', error)
        let errorMessage = '❌ Could not get your location. '
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Please allow location access in your browser settings.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.'
            break
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.'
            break
          default:
            errorMessage += 'An unknown error occurred.'
        }
        
        errorMessage += '\n\nYou can type your location manually instead.'
        
        setMessages(prev => {
          const filtered = prev.filter(m => m.content !== '📍 Getting your current location...')
          return [...filtered, {
            role: 'assistant',
            content: errorMessage
          }]
        })
        
        setIsGettingLocation(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  }

  const searchLocation = async (query) => {
    if (!query.trim()) return

    setIsSearching(true)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', Delhi, India')}&limit=5`
      )
      const data = await response.json()
      setSearchResults(data)
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    searchLocation(searchQuery)
  }

  const selectSearchResult = (result) => {
    setUserLocation({
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      name: result.display_name.split(',').slice(0, 3).join(',')
    })
    
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `✅ **Location Set!**\n📍 ${result.display_name.split(',').slice(0, 3).join(',')}\n\n${extractedData ? '✨ Perfect! Now click **"Submit Issue"** below to report this to the authorities.' : 'Now, describe the civic issue at this location.'}`
    }])
    
    setShowLocationPicker(false)
    setSearchQuery('')
    setSearchResults([])
  }

  const handleManualCoordinates = () => {
    const lat = prompt('Enter latitude (e.g., 28.5494):')
    const lon = prompt('Enter longitude (e.g., 77.2001):')
    
    if (lat && lon) {
      const latitude = parseFloat(lat)
      const longitude = parseFloat(lon)
      
      if (isNaN(latitude) || isNaN(longitude)) {
        alert('Invalid coordinates. Please enter valid numbers.')
        return
      }
      
      if (latitude < 28 || latitude > 29 || longitude < 76.5 || longitude > 77.5) {
        if (!confirm('These coordinates seem to be outside Delhi NCR. Continue anyway?')) {
          return
        }
      }
      
      setUserLocation({
        latitude,
        longitude,
        name: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
      })
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✅ **Coordinates Set!**\n📍 ${latitude.toFixed(6)}, ${longitude.toFixed(6)}\n\n${extractedData ? '✨ Perfect! Click **"Submit Issue"** below.' : 'Now describe the issue at this location.'}`
      }])
      
      setShowLocationPicker(false)
    }
  }

  const uploadImage = async (file, userId, issueId) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/${issueId}-${Date.now()}.${fileExt}`
    
    const { data, error } = await supabase.storage
      .from('issue-images')
      .upload(fileName, file)

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('issue-images')
      .getPublicUrl(fileName)

    return publicUrl
  }

  const handleSubmitIssue = async () => {
    if (!extractedData) return

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: '❌ Please sign in to submit issues.'
        }])
        return
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⏳ Submitting your issue...'
      }])

      // Prepare coordinates - use actual GPS if available
      let locationText = extractedData.location
      
      if (userLocation && userLocation.latitude && userLocation.longitude) {
        locationText = userLocation.name
      }

      // Insert issue with coordinates
      const insertData = {
        user_id: user.id,
        description: extractedData.description,
        category: extractedData.category,
        location: locationText,
        severity: extractedData.severity,
        status: 'reported',
        image_url: null,
        // Add lat/lng for map display
        location_lat: userLocation?.latitude || null,
        location_lng: userLocation?.longitude || null
      }

      const { data: issueData, error: insertError } = await supabase
        .from('issues')
        .insert([insertData])
        .select()
        .single()

      if (insertError) {
        console.error('Insert error:', insertError)
        throw insertError
      }

      // Update with coordinates using PostGIS function if we have location
      if (userLocation && userLocation.latitude && userLocation.longitude && issueData) {
        try {
          const { error: coordError } = await supabase.rpc('update_issue_coordinates', {
            issue_id: issueData.id,
            lat: userLocation.latitude,
            lon: userLocation.longitude
          })
          
          if (coordError) {
            console.warn('RPC update failed, trying direct update:', coordError)
            // If function doesn't exist, try direct update with WKT
            const { error: directError } = await supabase
              .from('issues')
              .update({ 
                coordinates: `POINT(${userLocation.longitude} ${userLocation.latitude})`
              })
              .eq('id', issueData.id)
            
            if (directError) {
              console.warn('Direct coordinate update also failed:', directError)
            }
          }
        } catch (coordUpdateError) {
          console.warn('Could not update coordinates:', coordUpdateError)
          // Continue anyway - issue is created, just without precise coordinates
        }
      }

      // Upload image if selected
      let imageUrl = null
      if (selectedImage && issueData) {
        try {
          imageUrl = await uploadImage(selectedImage, user.id, issueData.id)
          
          // Update issue with image URL
          const { error: updateError } = await supabase
            .from('issues')
            .update({ image_url: imageUrl })
            .eq('id', issueData.id)

          if (updateError) console.error('Error updating image URL:', updateError)
        } catch (imgError) {
          console.error('Error uploading image:', imgError)
          // Continue even if image upload fails
        }
      }

      setMessages(prev => {
        // Remove the "Submitting..." message
        const filtered = prev.filter(m => m.content !== '⏳ Submitting your issue...')
        return [...filtered, {
          role: 'assistant',
          content: `✅ Issue Submitted Successfully!${imageUrl ? '\n📷 Image uploaded' : ''}\n\nYour ${extractedData.category} issue has been reported to ${extractedData.authority}.\n\n📊 Track Status: Go to your Dashboard to view real-time updates\n📞 Follow Up: Call ${extractedData.helpline} for urgent updates\n\nIs there anything else I can help you with?`
        }]
      })
      
      setExtractedData(null)
      setUserLocation(null)
      handleRemoveImage()
    } catch (error) {
      console.error('Error submitting issue:', error)
      
      let errorMessage = '❌ Failed to submit issue.\n\n'
      
      if (error.message) {
        errorMessage += `Error: ${error.message}\n\n`
      }
      
      if (error.code === '42883') {
        errorMessage += 'Database function error. Please check your database setup.'
      } else if (error.code === '23505') {
        errorMessage += 'Duplicate entry. Please try again.'
      } else if (error.message?.includes('coordinates')) {
        errorMessage += 'Location coordinates format issue. Please try selecting location again.'
      } else {
        errorMessage += 'Please try again or use the manual report form.'
      }
      
      setMessages(prev => {
        const filtered = prev.filter(m => m.content !== '⏳ Submitting your issue...')
        return [...filtered, {
          role: 'assistant',
          content: errorMessage
        }]
      })
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0a1511] rounded-2xl border border-[#cfe7df] dark:border-[#2a5042] overflow-hidden shadow-xl relative">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-[#0ea371] px-6 py-4 flex items-center gap-3">
        <div className="size-10 bg-white/20 rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-2xl">smart_toy</span>
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">Civic Assistant AI</h3>
          <p className="text-white/80 text-xs">Voice & Text Issue Reporter</p>
        </div>
        <div className="ml-auto">
          <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
            <div className="size-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-white text-xs font-semibold">Online</span>
          </div>
        </div>
      </div>

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a1511] rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden border-2 border-primary shadow-2xl">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary to-[#0ea371] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-white text-2xl">location_searching</span>
                <h3 className="text-white font-bold text-lg">Select Location</h3>
              </div>
              <button
                onClick={() => {
                  setShowLocationPicker(false)
                  setSearchQuery('')
                  setSearchResults([])
                }}
                className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
              {/* Option 1: Search Location */}
              <div className="mb-6">
                <h4 className="text-[#0d1b17] dark:text-white font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">search</span>
                  Search for a Location
                </h4>
                <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search area, landmark, or address in Delhi..."
                    className="flex-1 px-4 py-3 rounded-xl border border-[#cfe7df] dark:border-[#2a5042] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={isSearching || !searchQuery.trim()}
                    className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSearching ? 'Searching...' : 'Search'}
                  </button>
                </form>
                
                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="space-y-2 max-h-64 overflow-y-auto border border-[#cfe7df] dark:border-[#2a5042] rounded-xl p-2">
                    {searchResults.map((result, idx) => (
                      <button
                        key={idx}
                        onClick={() => selectSearchResult(result)}
                        className="w-full text-left p-3 rounded-lg hover:bg-primary/10 transition-colors border border-transparent hover:border-primary"
                      >
                        <div className="flex items-start gap-3">
                          <span className="material-symbols-outlined text-primary mt-1">location_on</span>
                          <div className="flex-1">
                            <p className="text-[#0d1b17] dark:text-white font-semibold text-sm">
                              {result.display_name.split(',')[0]}
                            </p>
                            <p className="text-[#4c9a80] text-xs">
                              {result.display_name.split(',').slice(1, 4).join(', ')}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#cfe7df] dark:border-[#2a5042]"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white dark:bg-[#0a1511] text-[#4c9a80]">OR</span>
                </div>
              </div>

              {/* Option 2: Current GPS */}
              <div className="mb-6">
                <h4 className="text-[#0d1b17] dark:text-white font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">my_location</span>
                  Use Current GPS Location
                </h4>
                <button
                  onClick={() => {
                    setShowLocationPicker(false)
                    getCurrentLocation()
                  }}
                  disabled={isGettingLocation}
                  className="w-full px-6 py-4 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-2xl">
                      gps_fixed
                    </span>
                    <div className="text-left">
                      <p className="font-bold text-[#0d1b17] dark:text-white">
                        {isGettingLocation ? 'Getting location...' : 'Use My Current Location'}
                      </p>
                      <p className="text-xs text-[#4c9a80]">Most accurate for issues near you</p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#cfe7df] dark:border-[#2a5042]"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white dark:bg-[#0a1511] text-[#4c9a80]">OR</span>
                </div>
              </div>

              {/* Option 3: Manual Coordinates */}
              <div>
                <h4 className="text-[#0d1b17] dark:text-white font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">pin_drop</span>
                  Enter Coordinates Manually
                </h4>
                <button
                  onClick={handleManualCoordinates}
                  className="w-full px-6 py-4 bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-800 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                >
                  <div className="flex items-center justify-center gap-3">
                    <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 text-2xl">
                      edit_location
                    </span>
                    <div className="text-left">
                      <p className="font-bold text-[#0d1b17] dark:text-white">Enter Latitude & Longitude</p>
                      <p className="text-xs text-[#4c9a80]">For precise technical reports</p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Popular Locations Quick Select */}
              <div className="mt-6 pt-6 border-t border-[#cfe7df] dark:border-[#2a5042]">
                <h4 className="text-[#0d1b17] dark:text-white font-bold mb-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">star</span>
                  Popular Areas
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Connaught Place', lat: 28.6315, lon: 77.2167 },
                    { name: 'Hauz Khas', lat: 28.5494, lon: 77.2001 },
                    { name: 'Dwarka Sector 21', lat: 28.5516, lon: 77.0588 },
                    { name: 'Rohini Sector 7', lat: 28.7333, lon: 77.1167 },
                    { name: 'Saket', lat: 28.5244, lon: 77.2066 },
                    { name: 'Vasant Kunj', lat: 28.5217, lon: 77.1599 }
                  ].map((loc, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setUserLocation({
                          latitude: loc.lat,
                          longitude: loc.lon,
                          name: loc.name + ', Delhi'
                        })
                        setMessages(prev => [...prev, {
                          role: 'assistant',
                          content: `✅ **Location Set!**\n📍 ${loc.name}, Delhi\n\n${extractedData ? '✨ Perfect! Click **"Submit Issue"** below to report.' : 'Now describe the civic issue at this location.'}`
                        }])
                        setShowLocationPicker(false)
                      }}
                      className="px-4 py-2 text-sm bg-[#e7f3ef] dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white rounded-lg hover:bg-primary hover:text-white transition-colors font-medium"
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message, idx) => (
          <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              message.role === 'user'
                ? 'bg-primary text-white rounded-br-sm'
                : 'bg-[#e7f3ef] dark:bg-[#1e3a31] text-[#0d1b17] dark:text-white rounded-bl-sm'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
            </div>
          </div>
        ))}
        
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-[#e7f3ef] dark:bg-[#1e3a31] rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="size-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs text-[#4c9a80]">Analyzing...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Extracted Data Preview */}
      {extractedData && (
        <div className="px-6 py-4 bg-[#f8fcfa] dark:bg-[#1e3a31]/50 border-t border-[#cfe7df] dark:border-[#2a5042]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <p className="text-xs font-bold text-[#4c9a80] uppercase">Ready to Submit</p>
              <div className="grid grid-cols-2 gap-3 text-xs mb-2">
                <div className="bg-white dark:bg-[#0a1511] rounded-lg p-2">
                  <span className="text-[#4c9a80] block mb-1">Category</span>
                  <span className="font-bold text-[#0d1b17] dark:text-white capitalize text-sm">{extractedData.category}</span>
                </div>
                <div className="bg-white dark:bg-[#0a1511] rounded-lg p-2">
                  <span className="text-[#4c9a80] block mb-1">Severity</span>
                  <span className={`font-bold text-sm capitalize ${
                    extractedData.severity === 'urgent' ? 'text-red-600' :
                    extractedData.severity === 'high' ? 'text-orange-600' :
                    extractedData.severity === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>{extractedData.severity}</span>
                </div>
              </div>
              <div className="text-xs space-y-1">
                {userLocation ? (
                  <>
                    <p className="text-[#0d1b17] dark:text-white">
                      <span className="text-[#4c9a80]">📍 Location:</span> {userLocation.name}
                      <span className="ml-2 text-green-600 dark:text-green-400 font-semibold">
                        ✓ GPS Locked
                      </span>
                    </p>
                    <p className="text-[#0d1b17] dark:text-white text-xs">
                      <span className="text-[#4c9a80]">🌐 Coordinates:</span> {userLocation.latitude.toFixed(6)}, {userLocation.longitude.toFixed(6)}
                    </p>
                  </>
                ) : (
                  <p className="text-orange-600 dark:text-orange-400 font-semibold">
                    ⚠️ Click 📍 location button to set location
                  </p>
                )}
                <p className="text-[#0d1b17] dark:text-white">
                  <span className="text-[#4c9a80]">🏛️ Authority:</span> {extractedData.authority}
                </p>
                <p className="text-[#0d1b17] dark:text-white">
                  <span className="text-[#4c9a80]">📞 Helpline:</span> {extractedData.helpline}
                </p>
                {imagePreview && (
                  <div className="mt-2">
                    <span className="text-[#4c9a80] block mb-1">📷 Attached Image:</span>
                    <div className="relative inline-block">
                      <img src={imagePreview} alt="Issue preview" className="h-20 w-auto rounded-lg border border-[#cfe7df]" />
                      <button
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 size-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleSubmitIssue}
              disabled={!userLocation}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                userLocation 
                  ? 'bg-primary text-white hover:bg-primary/90' 
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 cursor-not-allowed'
              }`}
              title={!userLocation ? 'Please set location first' : 'Submit your issue'}
            >
              <span className="material-symbols-outlined text-lg">send</span>
              {userLocation ? 'Submit Issue' : 'Set Location First'}
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-6 py-4 bg-white dark:bg-[#0a1511] border-t border-[#cfe7df] dark:border-[#2a5042]">
        {/* Image Preview */}
        {imagePreview && !extractedData && (
          <div className="mb-3 relative inline-block">
            <img src={imagePreview} alt="Selected" className="h-20 w-auto rounded-lg border border-[#cfe7df]" />
            <button
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 size-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        )}
        
        <div className="flex items-end gap-3">
          <button
            onClick={toggleVoiceInput}
            className={`flex-shrink-0 size-12 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-[#e7f3ef] dark:bg-[#1e3a31] text-primary hover:bg-primary hover:text-white'
            }`}
            disabled={isProcessing}
          >
            <span className="material-symbols-outlined text-2xl">
              {isListening ? 'mic' : 'mic_none'}
            </span>
          </button>

          <button
            onClick={() => setShowLocationPicker(true)}
            className={`flex-shrink-0 size-12 rounded-full flex items-center justify-center transition-all ${
              userLocation
                ? 'bg-green-500 text-white'
                : extractedData
                ? 'bg-primary text-white animate-pulse'
                : 'bg-[#e7f3ef] dark:bg-[#1e3a31] text-primary hover:bg-primary hover:text-white'
            }`}
            disabled={isProcessing}
            title={userLocation ? 'Location set - click to change' : extractedData ? 'Click to set location (required)' : 'Describe issue first'}
          >
            <span className="material-symbols-outlined text-2xl">
              {userLocation ? 'location_on' : 'location_searching'}
            </span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 size-12 rounded-full bg-[#e7f3ef] dark:bg-[#1e3a31] text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-all"
            disabled={isProcessing}
          >
            <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isListening ? 'Listening...' : 'Describe the civic issue or ask a question...'}
              className="w-full px-4 py-3 pr-12 rounded-xl border border-[#cfe7df] dark:border-[#2a5042] bg-transparent text-[#0d1b17] dark:text-white focus:ring-2 focus:ring-primary focus:border-primary resize-none"
              rows="1"
              disabled={isProcessing || isListening}
            />
            {isListening && (
              <div className="absolute right-3 top-3 flex items-center gap-1">
                <div className="size-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-red-500 font-semibold">Recording</span>
              </div>
            )}
          </div>

          <button
            onClick={handleSend}
            disabled={!input.trim() || isProcessing || isListening}
            className="flex-shrink-0 size-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-2xl">send</span>
          </button>
        </div>
        
        <div className="mt-2 flex items-center justify-between text-xs text-[#4c9a80]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">info</span>
              Press Enter to send, Shift+Enter for new line
            </span>
          </div>
          <div className="flex items-center gap-3">
            {userLocation && (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400 font-semibold">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                GPS locked
              </span>
            )}
            {recognitionRef.current && (
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">mic</span>
                Voice
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">image</span>
              Photo
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">location_on</span>
              Location
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
