// WhatsApp Bot Server (Express.js Alternative)
// Run this alongside your React app if you prefer traditional backend

const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const twilio = require('twilio');
const multer = require('multer');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config();

const app = express();
const upload = multer();

// Enable CORS
app.use(cors());

// Add body parsers for Twilio webhook data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Initialize clients
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// In-memory conversation state (use Redis for production)
const conversations = new Map();

// Webhook endpoint for incoming WhatsApp messages
app.post('/whatsapp/webhook', async (req, res) => {
  try {
    const { From, Body, NumMedia, MediaUrl0, MediaContentType0, Latitude, Longitude } = req.body;
    
    console.log('📱 WhatsApp message received:', {
      from: From,
      body: Body,
      hasMedia: NumMedia > 0,
      hasLocation: !!(Latitude && Longitude)
    });

    // Get conversation state
    let state = conversations.get(From) || { step: 'initial' };
    
    let responseMessage = await handleConversation(state, {
      from: From,
      body: Body,
      mediaUrl: NumMedia > 0 ? MediaUrl0 : null,
      mediaType: NumMedia > 0 ? MediaContentType0 : null,
      latitude: Latitude,
      longitude: Longitude
    });

    console.log('🤖 Response message:', responseMessage);

    // Save state
    conversations.set(From, state);

    // Send response
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(responseMessage);

    console.log('📤 Sending TwiML response');
    res.type('text/xml').send(twiml.toString());

  } catch (error) {
    console.error('❌ Webhook error:', error);
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message('Sorry, something went wrong. Please try again later.');
    res.type('text/xml').send(twiml.toString());
  }
});

// Handle conversation flow
async function handleConversation(state, input) {
  const { from, body, mediaUrl, mediaType, latitude, longitude } = input;

  switch (state.step) {
    case 'initial':
      // Check for greetings/start commands
      if (body && /^(hello|hi|hey|start|help)$/i.test(body.trim())) {
        // Welcome message
        return (
          `🌱 *Welcome to Delhi Civic Assistant!*\n\n` +
          `Report civic issues instantly:\n\n` +
          `1️⃣ Describe the issue (or send a photo)\n` +
          `2️⃣ Share your location\n` +
          `3️⃣ Get complaint ID & tracking link\n\n` +
          `*Example:* "Garbage not collected for 3 days"\n\n` +
          `Or send a photo directly! 📸`
        );
      }
      
      if (mediaUrl) {
        // User sent a photo
        state.mediaUrl = mediaUrl;
        state.mediaType = mediaType;
        state.description = body || 'Issue reported via WhatsApp';
        state.step = 'awaiting_location';
        return (
          `📸 *Photo received!*\n\n` +
          `To complete your report, please:\n\n` +
          `1️⃣ Share your location (tap 📎 → Location)\n` +
          `OR\n` +
          `2️⃣ Type your area name (e.g., "Rohini Sector 15")`
        );
      } else if (body) {
        // User sent text - treat as issue description
        state.description = body;
        state.step = 'awaiting_photo_or_location';
        return (
          `✅ *Issue noted!*\n\n` +
          `"${body}"\n\n` +
          `Please send:\n` +
          `📸 Photo of the issue (optional)\n` +
          `📍 Your location\n\n` +
          `Or type 'skip' to proceed without photo.`
        );
      } else {
        // No text or media - show welcome
        return (
          `🌱 *Welcome to Delhi Civic Assistant!*\n\n` +
          `Report civic issues instantly:\n\n` +
          `1️⃣ Describe the issue (or send a photo)\n` +
          `2️⃣ Share your location\n` +
          `3️⃣ Get complaint ID & tracking link\n\n` +
          `*Example:* "Garbage not collected for 3 days"\n\n` +
          `Or send a photo directly! 📸`
        );
      }

    case 'awaiting_photo_or_location':
      if (body?.toLowerCase() === 'skip') {
        state.step = 'awaiting_location';
        return `Okay! Now please share your location 📍\n\nTap the 📎 icon → Location`;
      } else if (mediaUrl) {
        state.mediaUrl = mediaUrl;
        state.mediaType = mediaType;
        state.step = 'awaiting_location';
        return `📸 *Photo received!*\n\nNow share your location 📍`;
      } else if (latitude && longitude) {
        state.location = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
        await createIssue(state, from);
        const confirmMsg = getConfirmationMessage(state);
        conversations.delete(from);
        return confirmMsg;
      }
      break;

    case 'awaiting_location':
      if (latitude && longitude) {
        // Precise location shared
        state.location = { lat: parseFloat(latitude), lng: parseFloat(longitude) };
        await createIssue(state, from);
        const confirmMsg = getConfirmationMessage(state);
        conversations.delete(from);
        return confirmMsg;
      } else if (body) {
        // Area name typed
        const coords = geocodeArea(body);
        if (coords) {
          state.location = coords;
          state.locationAddress = body;
          await createIssue(state, from);
          const confirmMsg = getConfirmationMessage(state);
          conversations.delete(from);
          return confirmMsg;
        } else {
          return (
            `❌ Couldn't find location "${body}"\n\n` +
            `Please try:\n` +
            `• Sharing location (📎 → Location)\n` +
            `• More specific area name\n` +
            `• Nearby landmark`
          );
        }
      }
      break;

    default:
      return `Type 'start' to report a new issue 🌱`;
  }
}

// Create issue in database
async function createIssue(state, from) {
  try {
    // Download and upload media if present
    let imageUrl = null;
    if (state.mediaUrl) {
      imageUrl = await downloadAndUploadMedia(state.mediaUrl, state.mediaType);
    }

    // Simple classification (can add AI here)
    const description = state.description || 'Issue reported via WhatsApp';
    const category = classifyFromDescription(description);
    const phoneNumber = from.replace('whatsapp:', '');

    // Insert into Supabase
    const { data, error } = await supabase
      .from('issues')
      .insert({
        description: description,
        category: category,
        severity: 'medium',
        location_lat: state.location.lat,
        location_lng: state.location.lng,
        location: state.locationAddress || `${state.location.lat}, ${state.location.lng}`,
        image_urls: imageUrl ? [imageUrl] : [],
        status: 'reported',
        user_phone: phoneNumber,
        source: 'whatsapp'
      })
      .select()
      .single();

    if (error) throw error;

    state.issue = data;
    console.log('✅ Issue created:', data.complaint_id);
  } catch (error) {
    console.error('❌ Error creating issue:', error);
    throw error;
  }
}

// Download media from Twilio and upload to Supabase
async function downloadAndUploadMedia(mediaUrl, mediaType) {
  try {
    // Download from Twilio
    const response = await fetch(mediaUrl, {
      headers: {
        'Authorization': 'Basic ' + Buffer.from(
          `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
        ).toString('base64')
      }
    });

    if (!response.ok) throw new Error('Failed to download media');

    const buffer = await response.buffer();
    
    // Upload to Supabase Storage
    const fileName = `whatsapp-${Date.now()}.${mediaType.split('/')[1]}`;
    const { data, error } = await supabase.storage
      .from('issue-images')
      .upload(fileName, buffer, {
        contentType: mediaType,
        upsert: false
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('issue-images')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Media upload error:', error);
    return null;
  }
}

// Simple keyword-based classification
function classifyFromDescription(text) {
  const lower = text.toLowerCase();
  
  if (/(garbage|trash|waste|dump|litter)/i.test(lower)) return 'waste';
  if (/(water|leak|pipe|tap|supply)/i.test(lower)) return 'water';
  if (/(electricity|power|light|streetlight)/i.test(lower)) return 'electricity';
  if (/(road|pothole|street|path)/i.test(lower)) return 'roads';
  if (/(air|pollution|smoke|dust)/i.test(lower)) return 'air';
  
  return 'other';
}

// Geocode area name to coordinates
function geocodeArea(areaName) {
  const areas = {
    'rohini': { lat: 28.7495, lng: 77.0736 },
    'dwarka': { lat: 28.5921, lng: 77.0460 },
    'karol bagh': { lat: 28.6519, lng: 77.1900 },
    'connaught place': { lat: 28.6315, lng: 77.2167 },
    'chandni chowk': { lat: 28.6506, lng: 77.2303 },
    'saket': { lat: 28.5244, lng: 77.2066 },
    'vasant vihar': { lat: 28.5677, lng: 77.1615 },
  };

  const normalized = areaName.toLowerCase().trim();
  for (const [area, coords] of Object.entries(areas)) {
    if (normalized.includes(area)) {
      return coords;
    }
  }

  // Default to Delhi center
  return { lat: 28.6139, lng: 77.2090 };
}

// Generate confirmation message
function getConfirmationMessage(state) {
  const issue = state.issue;
  const webUrl = `${process.env.WEB_APP_URL}/track/${issue.complaint_id}`;
  
  return (
    `✅ *Issue Reported Successfully!*\n\n` +
    `📋 *Complaint ID:* ${issue.complaint_id}\n` +
    `📍 *Location:* ${state.locationAddress || 'Coordinates shared'}\n` +
    `📂 *Category:* ${issue.category}\n\n` +
    `🔗 *Track your complaint:*\n${webUrl}\n\n` +
    `We'll notify you when authorities respond.\n\n` +
    `Thank you for making Delhi better! 🌱`
  );
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'whatsapp-bot' });
});

// Start server
const PORT = process.env.WHATSAPP_BOT_PORT || 3001;
app.listen(PORT, () => {
  console.log(`🤖 WhatsApp Bot server running on port ${PORT}`);
  console.log(`📱 Webhook URL: http://localhost:${PORT}/whatsapp/webhook`);
});

module.exports = app;
