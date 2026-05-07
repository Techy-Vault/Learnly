# 🌱 Learnly AI Platform

<div align="center">

![Learnly Logo](learnly-frontend/public/assets/logo/logo-full.png)

**AI-Powered Learning Platform for Indian Students**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-009688)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB)](https://www.python.org/)
[![Supabase](https://img.shields.io/badge/Supabase-1.0+-3ECF8E)](https://supabase.com/)

[▶️ **Live Demo**](https://learnly-demo.vercel.app) | [📖 **Documentation**](./docs) | [🚀 **Getting Started**(#-getting-started) | [🤝 **Contributing**](./CONTRIBUTING.md)

---

**Empowering 200M+ Indian Students with Personalized AI Learning**

</div>

---

## ✨ Features

### 🎯 **Personalized Learning Paths**
- AI-driven curriculum adaptation based on learning style
- Multi-tier progression: **Sprout** → **Scholar** → **Achiever** → **Builder**
- Gamified XP system with streaks and achievements

### 🤖 **AI Tutor - Lumi**
<div align="center">
<img src="learnly-frontend/public/assets/landing/lumi_chat_mockup_1778160299317.png" alt="Lumi AI Chat Interface" width="600">
</div>

- **Voice-activated AI tutor** with wake word detection
- **Multilingual support** (English, Hindi, Tamil, Telugu, more)
- **Context-aware conversations** for each subject
- **Offline capability** with local LLM integration

### 📚 **Smart Audiobooks**
<div align="center">
<img src="learnly-frontend/public/assets/landing/audiobook_step_mockup_1778160316410.png" alt="Audiobook Generation" width="600">
</div>

- **Upload textbook screenshots** → AI generates audiobooks
- **Natural voice synthesis** with emotion and pacing
- **Chapter-wise segmentation** with summaries
- **Progress tracking** and bookmarking

### 🎮 **Interactive Quizzes**
<div align="center">
<img src="learnly-frontend/public/assets/landing/quiz_step_mockup_1778160333583.png" alt="Interactive Quiz Interface" width="600">
</div>

- **Adaptive difficulty** based on performance
- **Instant feedback** with detailed explanations
- **Subject-specific questions** (Physics, Math, Chemistry, etc.)
- **Performance analytics** and improvement suggestions

### 💼 **Career Builder (Advanced Tier)**
<div align="center">
<img src="learnly-frontend/public/assets/landing/interview_step_mockup_1778160348266.png" alt="Mock Interview Interface" width="600">
</div>

- **AI-powered mock interviews** with real-time feedback
- **DSA practice sessions** with problem-solving guidance
- **Resume building** and profile optimization
- **Industry connections** and internship opportunities

### 👨‍👩‍👧‍👦 **Parent Dashboard**
- **Progress monitoring** with detailed analytics
- **Goal setting** and reward systems (bounties)
- **Learning time management** and screen time controls
- **Performance reports** and achievement tracking

---

## 🏗️ Architecture

### 🎨 **Frontend** (React + TypeScript)
```
learnly-frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Route components
│   ├── store/              # Zustand state management
│   ├── api/                # API clients and services
│   ├── lib/                # Utility libraries
│   └── types/              # TypeScript definitions
├── public/
│   ├── assets/             # Images, icons, fonts
│   └── wllama/             # WebAssembly LLM files
└── dist/                   # Build output
```

### ⚡ **Backend** (FastAPI + Python)
```
learnly-backend/
├── app/
│   ├── routers/            # API endpoints
│   ├── services/           # Business logic
│   ├── models/             # Database models
│   ├── dependencies.py     # Dependency injection
│   └── database.py         # Database connections
├── models/                 # Local AI models
│   └── gemma-2-2b-it-Q4_K_M.gguf  # Local LLM
└── requirements.txt        # Python dependencies
```

### 🗄️ **Database & Services**
- **Supabase**: Authentication, real-time database, storage
- **Local LLM**: Gemma 2B for offline AI capabilities
- **Google Gemini**: Advanced AI reasoning
- **Sarvam AI**: Indian language processing

---

## 🚀 Getting Started

### 📋 **Prerequisites**

- **Node.js** 18.0+ and **npm** 8.0+
- **Python** 3.10+ and **pip**
- **Git** for version control

### ⚙️ **Installation**

#### 1. **Clone the Repository**
```bash
git clone https://github.com/Techy-Vault/Learnly.git
cd Learnly
```

#### 2. **Backend Setup**
```bash
cd learnly-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
cp .env.example .env
# Edit .env with your API keys (see Configuration section)

# Start the backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 3. **Frontend Setup**
```bash
cd learnly-frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.local.example .env.local
# Edit .env.local with your configuration

# Start the development server
npm run dev
```

#### 4. **Access the Application**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### 🔧 **Configuration**

#### Backend Environment Variables (.env)
```env
# Database
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# AI Services
GEMINI_API_KEY=your_gemini_api_key
SARVAM_API_KEY=your_sarvam_api_key
YOUTUBE_API_KEY=your_youtube_api_key
BEYOND_PRESENCE_AVATAR_ID=your_avatar_id
```

#### Frontend Environment Variables (.env.local)
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 🎮 Demo Access

For quick testing without setup, use the **Demo Bypass** feature:

### 🚪 **Quick Demo Access**
1. Visit http://localhost:5173
2. Click any demo button: **Student** | **Teacher** | **Parent**
3. Enjoy full functionality without authentication!

### 🎭 **Demo Accounts**
- **Student**: `student@learnly.dev` - Access all learning features
- **Teacher**: `teacher@learnly.dev` - Create quizzes and monitor students  
- **Parent**: `parent@learnly.dev` - Track child's progress
- **Builder**: `builder@learnly.dev` - Advanced career features

---

## 📊 Technology Stack

### 🎨 **Frontend Technologies**
<div align="center">

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI Framework | 18.2+ |
| **TypeScript** | Type Safety | 5.0+ |
| **Vite** | Build Tool | 4.4+ |
| **Tailwind CSS** | Styling | 3.3+ |
| **Framer Motion** | Animations | 10.16+ |
| **Zustand** | State Management | 4.4+ |
| **React Router** | Navigation | 6.15+ |
| **Axios** | HTTP Client | 1.5+ |

</div>

### ⚡ **Backend Technologies**
<div align="center">

| Technology | Purpose | Version |
|------------|---------|---------|
| **FastAPI** | API Framework | 0.104+ |
| **Python** | Backend Language | 3.10+ |
| **Supabase** | Database & Auth | 1.0+ |
| **Pydantic** | Data Validation | 2.4+ |
| **Uvicorn** | ASGI Server | 0.24+ |
| **SQLAlchemy** | ORM | 2.0+ |

</div>

### 🤖 **AI & ML Technologies**
<div align="center">

| Technology | Purpose | Provider |
|------------|---------|----------|
| **Gemma 2B** | Local LLM | Google |
| **Gemini API** | Advanced AI | Google |
| **Sarvam AI** | Indian Languages | Sarvam |
| **Whisper** | Speech Recognition | OpenAI |
| **Beyond Presence** | AI Avatars | Beyond Presence |

</div>

---

## 🌟 Key Features Deep Dive

### 🎯 **Adaptive Learning Algorithm**

Our AI analyzes student performance patterns and creates personalized learning paths:

```python
# Example: Adaptive difficulty adjustment
def adjust_difficulty(student_performance, current_difficulty):
    if student_performance.accuracy > 0.85:
        return min(current_difficulty + 1, 10)  # Increase difficulty
    elif student_performance.accuracy < 0.60:
        return max(current_difficulty - 1, 1)  # Decrease difficulty
    return current_difficulty
```

### 🔊 **Multilingual Voice Processing**

Support for 12+ Indian languages with real-time translation:

```typescript
// Voice processing pipeline
const voicePipeline = {
  wakeWordDetection: 'Hey Lumi',
  speechToText: 'Whisper Model',
  languageDetection: 'Sarvam AI',
  textProcessing: 'Gemini API',
  textToSpeech: 'Natural Voice Synthesis'
}
```

### 📱 **Offline-First Architecture**

Core functionality works without internet:

- **Local LLM**: Gemma 2B model for offline AI tutoring
- **PWA Support**: Installable mobile app experience
- **Cached Content**: Downloaded lessons and audiobooks
- **Sync When Online**: Automatic data synchronization

---

## 📈 Performance & Analytics

### ⚡ **Performance Metrics**
- **Page Load**: < 2 seconds on 3G
- **AI Response**: < 3 seconds for queries
- **Voice Latency**: < 500ms for wake word detection
- **Offline Mode**: Full functionality without internet

### 📊 **Learning Analytics**
- **Progress Tracking**: Real-time performance metrics
- **Learning Patterns**: AI-powered insights
- **Strength/Weakness Analysis**: Subject-wise breakdown
- **Improvement Suggestions**: Personalized recommendations

---

## 🎨 UI/UX Design

### 🌈 **Design System**
- **Colors**: Vibrant, educational palette
- **Typography**: Dyslexia-friendly fonts
- **Animations**: Smooth, engaging transitions
- **Accessibility**: WCAG 2.1 AA compliant

### 📱 **Responsive Design**
- **Mobile-first** approach
- **Tablet optimization** for study sessions
- **Desktop experience** for detailed analytics
- **Cross-browser compatibility**

---

## 🔒 Security & Privacy

### 🛡️ **Security Measures**
- **End-to-end encryption** for all data
- **Secure authentication** with Supabase Auth
- **API rate limiting** to prevent abuse
- **Data anonymization** for analytics

### 🔐 **Privacy Features**
- **GDPR compliant** data handling
- **Parental controls** for minors
- **Data portability** for users
- **Right to delete** personal information

---

## 🚀 Deployment

### 🐳 **Docker Deployment**
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### ☁️ **Cloud Deployment**
- **Frontend**: Vercel, Netlify, or AWS S3
- **Backend**: Heroku, AWS Lambda, or DigitalOcean
- **Database**: Supabase (managed PostgreSQL)
- **Storage**: AWS S3 or CloudFront for media

### 📱 **Mobile App**
```bash
# Build mobile app with Capacitor
npm run build
npm run cap:android
npm run cap:ios
```

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

### 🎯 **Areas for Contribution**
- **Bug fixes** and performance improvements
- **New features** and functionality
- **Documentation** and tutorials
- **Translations** for regional languages
- **UI/UX** enhancements

### 📝 **Development Workflow**
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

### 🤖 **AI Partners**
- **Google Gemini** for advanced AI capabilities
- **Sarvam AI** for Indian language support
- **OpenAI Whisper** for speech recognition
- **Beyond Presence** for AI avatars

### 🎨 **Design Inspiration**
- Indian education system requirements
- Student feedback and testing
- Accessibility best practices
- Modern educational psychology

### 🏫 **Educational Partners**
- NCERT curriculum alignment
- State board integration
- Competitive exam preparation
- Skill development focus

---

## 📞 Contact & Support

### 💬 **Get Help**
- **Discord Community**: [Join our server](https://discord.gg/learnly)
- **GitHub Issues**: [Report bugs](https://github.com/Techy-Vault/Learnly/issues)
- **Email**: support@learnly.ai
- **Documentation**: [docs.learnly.ai](https://docs.learnly.ai)

### 📱 **Follow Us**
- **Twitter**: [@LearnlyAI](https://twitter.com/LearnlyAI)
- **LinkedIn**: [Learnly AI](https://linkedin.com/company/learnly-ai)
- **YouTube**: [Learnly Channel](https://youtube.com/c/LearnlyAI)

---

<div align="center">

## 🌟 **Star Us on GitHub!**

If you find this project helpful, please give it a ⭐ on GitHub!

[![GitHub stars](https://img.shields.io/github/stars/Techy-Vault/Learnly.svg?style=social&label=Star)](https://github.com/Techy-Vault/Learnly)

---

**Made with ❤️ for 200M+ Indian Students**

*Empowering every student to reach their full potential through AI-driven education*

</div>
