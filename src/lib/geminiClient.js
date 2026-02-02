import { GoogleGenerativeAI } from '@google/generative-ai'

const apiKey = import.meta.env.VITE_GEMINI_API_KEY

let genAI = null
let model = null

if (apiKey && apiKey !== 'your-gemini-api-key-here') {
  genAI = new GoogleGenerativeAI(apiKey)
  model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })
}

export const analyzeIssueWithAI = async (userInput) => {
  if (!model) {
    console.warn('Gemini API not configured, using fallback classification')
    return null
  }

  const prompt = `You are a civic assistant for Delhi, India. Analyze this citizen's complaint about a civic issue.

Extract these details:
1. category: One of [waste, water, electricity, roads, air, other]
2. severity: One of [low, medium, high, urgent] 
3. location: Extract any Delhi area, sector, landmark, or address mentioned. If NONE found, return empty string ""
4. guidance: 2-3 sentences of actionable advice

Citizen's report: "${userInput}"

IMPORTANT: 
- Extract location even if just area name is given (like "Dwarka", "Rohini", "Hauz Khas")
- Look for phrases like "in X", "at X", "near X", "X sector", "X area"
- If user says just a location name after context, that IS the location
- Only classify as urgent if words like "emergency", "urgent", "dangerous" appear
- Recognize Hindi words: bijli=electricity, sadak=roads, pani=water, kuda=waste

Examples:
- "garbage in Dwarka" → location: "Dwarka"
- "at Sector 10" → location: "Sector 10"
- "near Connaught Place" → location: "Connaught Place"
- "Hauz Khas metro" → location: "Hauz Khas metro"

Respond ONLY with valid JSON:
{
  "category": "waste",
  "severity": "medium",
  "location": "Dwarka Sector 10",
  "guidance": "Document with photos and report to MCD."
}`

  try {
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    console.log('Gemini AI response:', text)
    
    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const jsonText = jsonMatch[1] || jsonMatch[0]
      const parsed = JSON.parse(jsonText)
      console.log('Parsed AI analysis:', parsed)
      return parsed
    }
    console.warn('No valid JSON found in AI response')
    return null
  } catch (error) {
    console.error('Gemini API error:', error.message || error)
    return null
  }
}

export const generateAIResponse = async (userInput, analysisData) => {
  if (!model) {
    return null
  }

  const { category, severity, location, authority, helpline, email } = analysisData

  const prompt = `You are a helpful civic assistant for Delhi. A citizen reported: "${userInput}"

Classification:
- Category: ${category}
- Severity: ${severity}
- Location: ${location}
- Authority: ${authority}
- Helpline: ${helpline}

Generate a friendly, helpful response (2-3 sentences) that:
1. Acknowledges their concern
2. Confirms what you detected
3. Mentions the responsible authority

Keep it conversational and empathetic. Use simple language.`

  try {
    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('Gemini API error:', error)
    return null
  }
}

export { model }
