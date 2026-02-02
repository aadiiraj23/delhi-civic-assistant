# 🌱 Delhi Civic Assistant - Civic Engagement Platform for Delhi NCR

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black)](https://avinya-project.vercel.app)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-purple)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

> **Empowering citizens to report civic issues, file RTI applications, and track government responses - all in one platform.**

![Delhi Civic Assistant Platform](https://img.shields.io/badge/Status-Live-success)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🎯 Overview

**Delhi Civic Assistant** is a comprehensive civic engagement platform designed for Delhi NCR that bridges the gap between citizens and authorities. It provides an intuitive interface for reporting civic issues, filing RTI applications, and tracking resolutions with complete transparency.

### 🌟 Why Delhi Civic Assistant?

- **Instant Reporting**: Report civic issues via AI-powered chatbot or traditional forms
- **RTI Automation**: Simplifies Right to Information applications with smart templates
- **Real-time Tracking**: Monitor issue status and authority responses in real-time
- **Authority Dashboard**: Dedicated interface for government officials to manage and resolve issues
- **Gamification**: Earn points and rewards for active civic participation
- **Interactive Map**: Visualize civic issues across Delhi's 272 wards

---

## ✨ Features

### 🗺️ **Community Map**
- Interactive map with all 272 Delhi wards
- Ward-wise issue visualization
- Color-coded severity indicators
- Real-time issue updates

### 🤖 **AI-Powered Chatbot**
- Natural language issue reporting
- Smart category detection using Google Gemini AI
- Location-based ward identification
- Photo upload support

### 📄 **RTI Filing Wizard**
- 3-stage guided application process
- Automatic PIO (Public Information Officer) matching
- Smart question generation based on query context
- PDF generation with proper formatting
- Appeal template library with 5+ templates

### 📊 **Authority Dashboard**
- Issue management with bulk actions
- Status updates with real-time sync
- Resolution proof image upload
- Analytics and performance metrics
- Severity-based prioritization

### 📱 **Tracking Dashboard**
- Track issues by complaint ID
- Real-time status updates
- Authority response visibility
- Resolution proof display
- Timeline of updates

### 🎮 **Gamification System**
- Points for civic actions
- Level progression
- Login streaks
- Leaderboard

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18** - UI library
- **Vite 5** - Build tool
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Leaflet** - Interactive maps
- **Recharts** - Analytics visualization
- **Lucide React** - Icon library
- **jsPDF + html2canvas** - PDF generation

### **Backend**
- **Supabase** - PostgreSQL database
- **Supabase Auth** - Authentication
- **Supabase Storage** - Image hosting
- **Row Level Security** - Data protection

### **AI/ML**
- **Google Gemini AI** - Issue classification and RTI assistance

### **Deployment**
- **Vercel** - Frontend hosting
- **GitHub** - Version control

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- Supabase account
- Google Gemini API key

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/avinya-project.git
cd avinya-project
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

4. **Set up database**

Run the SQL scripts in order in Supabase SQL Editor:
```sql
1. sql/00_complete_setup.sql
2. sql/rti_automation_schema.sql
3. sql/create_issue_updates_table.sql
4. sql/add_resolution_proof.sql
```

5. **Create storage buckets**

In Supabase Dashboard → Storage:
- Create `issue-images` bucket (public)
- Create `rti-documents` bucket (public)

6. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure

```
avinya-project/
├── src/
│   ├── components/
│   │   ├── rti/              # RTI-related components
│   │   │   ├── ConverterEngine.jsx
│   │   │   ├── PIOIdentification.jsx
│   │   │   └── DocumentFormatter.jsx
│   │   ├── Auth.jsx          # Authentication
│   │   ├── Navbar.jsx        # Navigation
│   │   ├── Map.jsx           # Ward map
│   │   └── Chatbot.jsx       # AI chatbot
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── ReportIssue.jsx
│   │   ├── RTIFilingWizard.jsx
│   │   ├── AuthorityDashboard.jsx
│   │   ├── TrackingDashboard.jsx
│   │   ├── PIODirectory.jsx
│   │   └── AppealTemplates.jsx
│   ├── lib/
│   │   ├── supabaseClient.js
│   │   └── geminiClient.js
│   ├── data/
│   │   └── delhiWardsGeoJSON.js  # 272 wards data
│   ├── App.jsx
│   └── main.jsx
├── sql/
│   ├── 00_complete_setup.sql           # Main database schema
│   ├── rti_automation_schema.sql       # RTI tables
│   ├── create_issue_updates_table.sql  # Issue tracking
│   └── add_resolution_proof.sql        # Resolution features
├── whatsapp-bot/                       # Optional WhatsApp integration
├── public/
├── .env
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Supabase project URL | ✅ Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ Yes |
| `VITE_GEMINI_API_KEY` | Google Gemini API key | ✅ Yes |

Get your credentials from:
- **Supabase**: Dashboard → Settings → API
- **Gemini**: [Google AI Studio](https://makersuite.google.com/app/apikey)

---

## 🌐 Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect to Vercel**
- Go to [vercel.com](https://vercel.com)
- Import your GitHub repository
- Add environment variables
- Deploy!

3. **Update Supabase**
- Add your Vercel URL to Supabase → Authentication → URL Configuration

### Manual Build

```bash
npm run build
```

Output in `dist/` directory.

---

## 📊 Database Schema

### Main Tables
- `issues` - Civic issues reported by users
- `user_profiles` - User data with gamification
- `comments` - Issue discussions
- `issue_updates` - Status change history
- `rti_applications` - RTI submissions
- `pio_directory` - Public Information Officers (50 entries)
- `appeal_templates` - RTI appeal templates (5 templates)

---

## 🎨 Key Features Implementation

### RTI Automation
- **Smart Question Generation**: Context-aware RTI questions using AI (9 scenario types)
- **Automatic PIO Matching**: Finds correct authority based on query with confidence scoring
- **PDF Generation**: Professional RTI documents with proper formatting using jsPDF
- **30-Day Tracker**: Automatic countdown from submission with visual indicators

### Authority Dashboard
- **Bulk Actions**: Update multiple issues at once
- **Image Upload**: Resolution proof with Supabase Storage integration
- **Real-time Sync**: WebSocket updates via Supabase Realtime
- **Analytics**: Performance metrics and trend visualization with Recharts

### Gamification
- **Point System**: Earn points for civic actions (report, comment, upvote)
- **Levels**: Progress through citizen ranks
- **Streaks**: Daily login rewards
- **User Profiles**: Track individual contributions

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

---

## 📝 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- Delhi Municipal Corporation for ward data
- Supabase for backend infrastructure
- Google Gemini for AI capabilities
- OpenStreetMap contributors for map data

---

## 📧 Contact

**Project Link**: [https://github.com/yourusername/avinya-project](https://github.com/yourusername/avinya-project)

**Live Demo**: [https://avinya-project.vercel.app](https://avinya-project.vercel.app)

---

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] SMS notifications
- [ ] Multi-language support (Hindi, Punjabi)
- [ ] Voice-based reporting
- [ ] Advanced analytics dashboard
- [ ] Community forums
- [ ] Verified authority badges

---

<div align="center">

**Made with ❤️ for Delhi NCR citizens**

[Live Demo](https://avinya-project.vercel.app) • [Report Bug](https://github.com/yourusername/avinya-project/issues) • [Request Feature](https://github.com/yourusername/avinya-project/issues)

</div>
