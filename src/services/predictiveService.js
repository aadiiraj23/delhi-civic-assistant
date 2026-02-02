import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)

export async function generatePredictiveInsights(issues) {
  try {
    if (!issues || issues.length === 0) {
      return getDefaultPredictions()
    }

    // Prepare data summary for AI
    const currentMonth = new Date().toLocaleString('en-US', { month: 'long' })
    const categoryCounts = issues.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1
      return acc
    }, {})

    const recentIssues = issues.slice(0, 50).map(issue => ({
      category: issue.category,
      description: issue.description,
      severity: issue.severity,
      date: new Date(issue.created_at).toLocaleDateString()
    }))

    const prompt = `You are an AI analyst for Delhi's civic management system. Analyze this data and provide predictions:

Current Month: ${currentMonth}
Issue Distribution: ${JSON.stringify(categoryCounts)}
Recent Issues: ${JSON.stringify(recentIssues)}

Provide predictions in JSON format with this structure:
{
  "seasonal": [
    {
      "title": "Brief title",
      "description": "Detailed prediction",
      "timeframe": "When this will occur",
      "severity": "low|medium|high|urgent",
      "category": "waste|water|air|transport|energy"
    }
  ],
  "alerts": [
    {
      "title": "Alert title",
      "description": "What to watch for",
      "icon": "warning|info|error",
      "priority": "low|medium|high"
    }
  ],
  "preventive": [
    {
      "title": "Action title",
      "description": "What citizens can do",
      "impact": "Expected benefit",
      "category": "waste|water|air|transport|energy"
    }
  ]
}

Consider Delhi-specific patterns:
- Summer (Apr-Jun): Water shortage, power outages
- Monsoon (Jul-Sep): Waterlogging, drainage issues
- Winter (Oct-Mar): Air pollution, smog
- Festival seasons: Waste accumulation, traffic

Provide 3-4 predictions, 2-3 alerts, and 3-4 preventive actions.`

    const model = genAI.getGenerativeModel({ model: 'gemini-pro' })
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const predictions = JSON.parse(jsonMatch[0])
      return predictions
    }

    return getDefaultPredictions()
  } catch (error) {
    console.error('Error generating predictions:', error)
    return getDefaultPredictions()
  }
}

function getDefaultPredictions() {
  const month = new Date().getMonth()
  
  // Summer predictions (Mar-Jun)
  if (month >= 2 && month <= 5) {
    return {
      seasonal: [
        {
          title: "Summer Water Shortage",
          description: "Increased water demand during summer months may lead to supply issues in South and West Delhi areas. Peak shortage expected in May.",
          timeframe: "April - June 2026",
          severity: "high",
          category: "water"
        },
        {
          title: "Power Outage Surge",
          description: "High electricity consumption due to cooling needs may cause power cuts, especially during peak hours (2 PM - 6 PM).",
          timeframe: "May - June 2026",
          severity: "medium",
          category: "energy"
        },
        {
          title: "Dust Storm Impact",
          description: "Pre-monsoon dust storms may worsen air quality and cause respiratory issues. Construction dust will be a major contributor.",
          timeframe: "April - May 2026",
          severity: "medium",
          category: "air"
        }
      ],
      alerts: [
        {
          title: "Heat Wave Warning",
          description: "Temperature expected to exceed 45°C. Watch for heat-related health issues and increased water consumption.",
          icon: "warning",
          priority: "high"
        },
        {
          title: "Peak Hour Load Shedding",
          description: "Prepare for potential power cuts during afternoon hours. Keep backup charged.",
          icon: "info",
          priority: "medium"
        }
      ],
      preventive: [
        {
          title: "Conserve Water Daily",
          description: "Reduce shower time, fix leaks, and reuse water for plants. Every drop counts during shortage.",
          impact: "Save 20-30 liters per day per household",
          category: "water"
        },
        {
          title: "Use Electricity Wisely",
          description: "Set AC to 24°C, use LED bulbs, and avoid running heavy appliances during peak hours.",
          impact: "Reduce load by 15-20%, prevent blackouts",
          category: "energy"
        },
        {
          title: "Indoor Air Quality",
          description: "Keep windows closed during dust storms, use air purifiers, and wear N95 masks outdoors.",
          impact: "Protect respiratory health during high AQI days",
          category: "air"
        },
        {
          title: "Rainwater Harvesting Prep",
          description: "Clean rooftop tanks and install rainwater harvesting systems before monsoon.",
          impact: "Store 50,000+ liters for summer use",
          category: "water"
        }
      ]
    }
  }
  
  // Monsoon predictions (Jul-Sep)
  if (month >= 6 && month <= 8) {
    return {
      seasonal: [
        {
          title: "Monsoon Waterlogging",
          description: "Heavy rainfall expected to cause severe waterlogging in low-lying areas, especially near Yamuna floodplains and South Delhi.",
          timeframe: "July - September 2026",
          severity: "urgent",
          category: "water"
        },
        {
          title: "Drainage System Overflow",
          description: "Clogged drains due to plastic waste may lead to flooding in residential areas. Critical zones: Dwarka, Rohini, Najafgarh.",
          timeframe: "Monsoon Season 2026",
          severity: "high",
          category: "waste"
        },
        {
          title: "Vector-Borne Diseases",
          description: "Stagnant water from waterlogging increases dengue and malaria risk. Health infrastructure may be strained.",
          timeframe: "August - October 2026",
          severity: "high",
          category: "water"
        }
      ],
      alerts: [
        {
          title: "Heavy Rainfall Warning",
          description: "IMD predicts above-normal rainfall. Avoid low-lying areas and waterlogging-prone zones.",
          icon: "warning",
          priority: "high"
        },
        {
          title: "Drain Clogging Risk",
          description: "Clear drains near your home. Report clogged drains immediately to prevent flooding.",
          icon: "error",
          priority: "high"
        }
      ],
      preventive: [
        {
          title: "Clear Drains Before Monsoon",
          description: "Remove plastic, leaves, and debris from drains in your area. Organize community clean-ups.",
          impact: "Prevent waterlogging and flooding in 500m radius",
          category: "waste"
        },
        {
          title: "Anti-Mosquito Measures",
          description: "Empty water containers, use mosquito nets, and spray anti-larvae solution in stagnant water.",
          impact: "Reduce dengue/malaria risk by 60%",
          category: "water"
        },
        {
          title: "Emergency Kit Ready",
          description: "Keep medicines, flashlight, dry food, and important documents in waterproof bags.",
          impact: "Stay prepared for 3-5 days of flooding",
          category: "water"
        },
        {
          title: "Proper Waste Disposal",
          description: "Never throw plastic in drains. Segregate wet and dry waste properly.",
          impact: "Prevent 70% of drain blockages",
          category: "waste"
        }
      ]
    }
  }
  
  // Winter predictions (Oct-Mar)
  return {
    seasonal: [
      {
        title: "Severe Air Pollution",
        description: "Smog and PM2.5 levels expected to reach hazardous levels due to stubble burning, Diwali crackers, and cold weather trapping pollutants.",
        timeframe: "October 2025 - February 2026",
        severity: "urgent",
        category: "air"
      },
      {
        title: "Festive Waste Surge",
        description: "Diwali and wedding season will generate 40% more waste than usual. Garbage collection may be delayed in some areas.",
        timeframe: "October - December 2025",
        severity: "medium",
        category: "waste"
      },
      {
        title: "Fog-Related Traffic Issues",
        description: "Dense fog in January-February will cause visibility issues, leading to traffic congestion and increased accidents.",
        timeframe: "January - February 2026",
        severity: "medium",
        category: "transport"
      },
      {
        title: "Winter Water Supply",
        description: "Increased water consumption for heating and cleaning during winter festivals may strain supply in some areas.",
        timeframe: "November - January 2026",
        severity: "low",
        category: "water"
      }
    ],
    alerts: [
      {
        title: "Air Quality Emergency",
        description: "AQI expected to exceed 400. Avoid outdoor activities, especially for children and elderly.",
        icon: "error",
        priority: "high"
      },
      {
        title: "Firecracker Pollution",
        description: "Post-Diwali AQI spike predicted. Plan to stay indoors for 2-3 days after festival.",
        icon: "warning",
        priority: "high"
      },
      {
        title: "Increased Waste Volume",
        description: "Festival season generates more waste. Expect slight delays in garbage collection.",
        icon: "info",
        priority: "medium"
      }
    ],
    preventive: [
      {
        title: "Minimize Pollution Sources",
        description: "Avoid crackers, use public transport, carpool, and plant trees. Every action reduces smog.",
        impact: "Collectively reduce AQI by 30-50 points",
        category: "air"
      },
      {
        title: "Use Air Purifiers Indoors",
        description: "Keep indoor AQI below 100 with HEPA purifiers, seal windows, and use indoor plants.",
        impact: "Maintain healthy indoor air during pollution peak",
        category: "air"
      },
      {
        title: "Eco-Friendly Festivals",
        description: "Use biodegradable decorations, donate old items, and compost organic waste from celebrations.",
        impact: "Reduce festival waste by 50%",
        category: "waste"
      },
      {
        title: "Health Precautions",
        description: "Wear N95 masks outdoors, avoid morning walks when AQI is worst, and stay hydrated.",
        impact: "Prevent respiratory issues during smog season",
        category: "air"
      }
    ]
  }
}

export function getPredictionIcon(category) {
  const icons = {
    water: 'water_drop',
    air: 'air',
    waste: 'delete',
    transport: 'directions_car',
    energy: 'bolt'
  }
  return icons[category] || 'analytics'
}

export function getSeverityColor(severity) {
  const colors = {
    low: 'text-green-600 bg-green-50 dark:bg-green-900/20 border-green-200',
    medium: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200',
    high: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 border-orange-200',
    urgent: 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200'
  }
  return colors[severity] || colors.medium
}

export function getAlertColor(priority) {
  const colors = {
    low: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 text-blue-700',
    medium: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 text-yellow-700',
    high: 'bg-red-50 dark:bg-red-900/20 border-red-200 text-red-700'
  }
  return colors[priority] || colors.medium
}

export function getAlertIcon(icon) {
  const icons = {
    warning: 'warning',
    info: 'info',
    error: 'error'
  }
  return icons[icon] || 'info'
}
