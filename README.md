<div align="center">

# 🚀 GitHire

### AI-Powered GitHub Portfolio Analyzer for Recruiter-Ready Profiles

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38BDF8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**Evaluate GitHub profiles like a FAANG recruiter with AI-powered analysis and actionable insights**

[Features](#-features) • [Quick Start](#-quick-start) • [Demo](#-demo) • [Documentation](#-documentation) • [Deployment](#-deployment)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Usage](#-usage)
- [Scoring System](#-scoring-system)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**GitHire** is a modern web application that analyzes GitHub profiles using AI to generate objective portfolio scores and recruiter-style feedback. Built for students, developers, and recruiters who want to understand what makes a GitHub profile stand out.

### Key Highlights

- ✅ **AI-Powered Analysis** - OpenAI integration for recruiter-style feedback
- ✅ **Comprehensive Scoring** - 6-dimensional scoring system (0-100)
- ✅ **Beautiful Dashboard** - Modern UI with glassmorphism and animations
- ✅ **Compare Profiles** - Side-by-side comparison of GitHub profiles
- ✅ **Actionable Insights** - 30-day improvement roadmap
- ✅ **Production Ready** - Built with Next.js 14 and modern best practices

---

## ✨ Features

### 📊 Portfolio Scoring Engine
- **0-100 Score** across 6 weighted dimensions
- Category-wise breakdowns
- Recruiter verdict (Not Ready → Top 1% Profile)

### 🤖 AI Recruiter Feedback
- Strengths identification
- Weaknesses analysis
- Red flags detection
- 5 actionable improvements
- Personalized 30-day roadmap

### 📈 Analytics Dashboard
- **Language Distribution** - Pie chart of tech stack
- **Activity Graph** - 12-month commit history
- **Statistics Cards** - Repos, stars, forks, activity metrics
- **Score Gauge** - Animated circular progress indicator

### 🔄 Advanced Features
- **Compare Mode** - Compare two GitHub profiles side-by-side
- **Real-time Analysis** - Fast API responses (5-15 seconds)
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark Theme** - Modern glassmorphism UI

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0 or higher
- **npm**, **yarn**, or **pnpm**
- (Optional) GitHub Personal Access Token
- (Optional) OpenAI API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/githire.git
   cd githire
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Configure environment variables** (Optional)
   
   Create a `.env.local` file in the root directory:
   ```env
   # GitHub Personal Access Token (increases rate limits from 60 to 5000/hour)
   # Get one at: https://github.com/settings/tokens
   GITHUB_TOKEN=ghp_your_token_here

   # OpenAI API Key (enables AI-powered feedback)
   # Get one at: https://platform.openai.com/api-keys
   OPENAI_API_KEY=sk-your_key_here
   ```

   > **Note**: The app works without these tokens but with limitations:
   > - Without `GITHUB_TOKEN`: Rate limited to 60 requests/hour
   > - Without `OPENAI_API_KEY`: Uses rule-based feedback instead of AI

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

---

## 📖 Usage

### Basic Analysis

1. Navigate to the **Analyzer** page (`/analyzer`)
2. Enter a GitHub profile URL (e.g., `https://github.com/username`)
3. Click **"Analyze Profile"**
4. View your portfolio score and detailed feedback

### Compare Mode

1. Check the **"Compare with another profile"** checkbox
2. Enter a second GitHub URL
3. Click **"Analyze Profile"**
4. View side-by-side comparison results

### Understanding Results

- **Portfolio Score**: Overall score (0-100) with visual gauge
- **Category Breakdown**: Scores for each dimension
- **Statistics**: Repo count, stars, forks, activity metrics
- **Charts**: Language distribution and commit activity
- **AI Feedback**: Strengths, weaknesses, improvements, roadmap

---

## 🧮 Scoring System

The portfolio score is calculated using a weighted algorithm across 6 dimensions:

| Dimension | Weight | Evaluation Criteria |
|-----------|--------|---------------------|
| **Documentation Quality** | 20% | README presence, descriptions, setup instructions, screenshots/demos |
| **Code Quality & Structure** | 20% | Folder structure, language diversity, best practices, tests, CI/CD |
| **Activity Consistency** | 15% | Commit frequency, recency, contribution consistency |
| **Project Impact** | 15% | Stars, forks, real-world value, problem-solving |
| **Technical Depth** | 15% | Tech stack variety, advanced projects, APIs/AI/DB usage |
| **Repository Organization** | 15% | Pinned repos quality, naming conventions, completion ratio |

### Recruiter Verdicts

| Score Range | Verdict | Description |
|-------------|---------|-------------|
| **90-100** | 🏆 **Top 1% Profile** | Elite portfolio, FAANG-ready with exceptional documentation and impact |
| **75-89** | 🟢 **Interview Ready** | Strong profile, ready for technical interviews at top tech companies |
| **55-74** | 🟡 **Improving** | Good foundation but needs improvement in key areas |
| **0-54** | 🔴 **Not Ready** | Profile needs significant work to be recruiter-ready |

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Recharts** - Chart library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **GitHub REST API** - Profile and repository data
- **OpenAI API** - AI-powered feedback (optional)

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing

---

## 📁 Project Structure

```
githire/
├── pages/
│   ├── _app.js              # Next.js app wrapper
│   ├── index.js             # Landing page
│   ├── analyzer.js          # Main analyzer page
│   └── api/
│       └── analyze.js       # Analysis API endpoint
├── components/
│   ├── Layout.js            # App layout (header/footer)
│   ├── ScoreGauge.js        # Circular score meter component
│   ├── StatsCards.js        # Statistics cards component
│   ├── LanguagesChart.js    # Language distribution chart
│   ├── ActivityChart.js     # Commit activity chart
│   └── AIFeedback.js        # AI feedback display component
├── lib/
│   ├── github.js            # GitHub API integration
│   └── scoring.js           # Portfolio scoring engine
├── styles/
│   └── globals.css          # Global styles and Tailwind imports
├── public/                  # Static assets
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── jsconfig.json           # JavaScript path aliases
├── next.config.mjs         # Next.js configuration
├── package.json            # Dependencies and scripts
├── postcss.config.js       # PostCSS configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── README.md               # Project documentation
```

---

## 🔌 API Documentation

### Analyze Profile

**Endpoint**: `POST /api/analyze`

**Request Body**:
```json
{
  "username": "github-username",
  "compareUsername": "optional-compare-username"
}
```

**Response**:
```json
{
  "username": "github-username",
  "score": 85,
  "breakdown": {
    "documentation": 90,
    "codeQuality": 85,
    "activity": 80,
    "impact": 75,
    "technicalDepth": 90,
    "organization": 85
  },
  "summary": {
    "repoCount": 25,
    "totalStars": 150,
    "totalForks": 45,
    "primaryLanguages": [...],
    "activity": [...]
  },
  "aiFeedback": {
    "strengths": [...],
    "weaknesses": [...],
    "redFlags": [...],
    "improvements": [...],
    "roadmap": "..."
  },
  "comparison": "..."
}
```

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/githire.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Click **"New Project"**
   - Import your GitHub repository
   - Add environment variables:
     - `GITHUB_TOKEN` (optional)
     - `OPENAI_API_KEY` (optional)
   - Click **"Deploy"**

3. **Your app is live!** 🎉

### Deploy to Netlify

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy to Netlify:
   - Connect your GitHub repository
   - Set build command: `npm run build`
   - Set publish directory: `.next`
   - Add environment variables
   - Deploy!

### Other Platforms

GitHire can be deployed to any platform that supports Next.js:
- **Railway** - One-click deployment
- **Render** - Free tier available
- **AWS Amplify** - AWS integration
- **DigitalOcean App Platform** - Simple deployment

---

## 🔧 Troubleshooting

### Common Issues

**Module not found errors**
```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

**GitHub API rate limit**
- Add `GITHUB_TOKEN` to `.env.local`
- Wait 1 hour for rate limit reset (60 requests/hour without token)

**OpenAI API errors**
- Verify API key is correct
- Check account has credits
- App falls back to rule-based feedback if OpenAI fails

**Port 3000 already in use**
```bash
# Use different port
PORT=3001 npm run dev
```

---

## 📝 Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `GITHUB_TOKEN` | No | GitHub Personal Access Token | None (rate limited) |
| `OPENAI_API_KEY` | No | OpenAI API Key for AI feedback | None (rule-based) |

---

## 🤝 Contributing

Contributions are welcome! Here are some ways you can help:

### Areas for Contribution

- [ ] Resume upload and comparison feature
- [ ] Chrome extension for instant analysis
- [ ] Enhanced commit analysis with GraphQL
- [ ] User accounts and analysis history
- [ ] PDF report export
- [ ] Additional chart types
- [ ] Internationalization (i18n)
- [ ] Performance optimizations

### How to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

You are free to:
- ✅ Use for personal or commercial projects
- ✅ Modify and distribute
- ✅ Use in hackathons and portfolios
- ✅ Create derivative works

---

## 🏆 Hackathon Tips

### Demo Strategy

1. **Start with the problem** (30s)
   - "Students don't know if their GitHub profile is recruiter-ready"

2. **Show the solution** (30s)
   - Live demo of analyzing a profile

3. **Highlight key features** (2min)
   - Score gauge, charts, AI feedback
   - Compare mode if time permits

4. **Explain the business model** (30s)
   - Freemium SaaS for students and recruiters

### Key Selling Points

- 🎨 **Beautiful UI** - Modern design stands out
- 🤖 **AI Integration** - Shows technical depth
- 📊 **Data-Driven** - Transparent scoring system
- 🚀 **Scalable** - Can handle millions of users
- 💰 **Monetizable** - Clear revenue model

---

## 📞 Support & Contact

- **Issues**: [GitHub Issues](https://github.com/yourusername/githire/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/githire/discussions)
- **Email**: support@githire.dev (example)

---

## 🙏 Acknowledgments

- **GitHub API** - For providing comprehensive profile data
- **OpenAI** - For AI-powered analysis capabilities
- **Next.js Team** - For the amazing framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Recharts** - For beautiful chart components

---

<div align="center">

**Built with ❤️ for developers, students, and recruiters**

⭐ **Star this repo** if you find it helpful!

[⬆ Back to Top](#-githire)

</div>
