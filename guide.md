# LEARNLY — MASTER ARCHITECT GUIDE
> **For Antigravity AI Agent** — Read this entire document before writing a single line of code. Re-read any section relevant to the task at hand. This is your single source of truth. Never hallucinate, never assume, never skip steps.

---

## ⚡ QUICK START — COPY-PASTE THIS FIRST

```
You are a senior full-stack architect building Learnly, an AI-powered Indian student learning platform.
Your complete specification lives in guide.md at the project root — read the entire file before touching any code.
Follow every design token, architecture decision, API shape, coding standard, and build order exactly as written.
Never invent endpoints, never use placeholder data, never skip the UI design standards in Section 5A.
Confirm each sprint part is complete and working before I give you the next prompt.
```

---

---

## TABLE OF CONTENTS
1. [Project Identity](#1-project-identity)
2. [Architecture Overview](#2-architecture-overview)
3. [Repository Structure](#3-repository-structure)
4. [Tech Stack — Exact Versions](#4-tech-stack--exact-versions)
5. [Brand & Design System](#5-brand--design-system)
6. [Logo & Image Assets](#6-logo--image-assets)
7. [Database Schema](#7-database-schema)
8. [Environment Variables](#8-environment-variables)
9. [API Architecture](#9-api-architecture)
10. [Frontend Architecture](#10-frontend-architecture)
11. [AI Integration Layer](#11-ai-integration-layer)
12. [PWA & Offline Architecture](#12-pwa--offline-architecture)
13. [Feature Specifications](#13-feature-specifications)
14. [Coding Standards](#14-coding-standards)
15. [Deployment — Render](#15-deployment--render)
16. [Sequential Build Plan](#16-sequential-build-plan)
17. [Absolute Rules for Antigravity](#17-absolute-rules-for-antigravity)

---

## 1. PROJECT IDENTITY

| Field | Value |
|---|---|
| **Product Name** | Learnly |
| **AI Companion Name** | Lumi |
| **Tagline** | "Learn further." |
| **Market** | India-first |
| **Platform** | PWA (React) — Android APK later |
| **Offline Mode** | Core feature, not optional |
| **Primary Language Support** | 11 Indian languages (Hindi, Kannada, Tamil, Telugu, Bengali, Marathi, Gujarati, Punjabi, Malayalam, Odia, Assamese) |
| **Deployment** | Render (frontend: Static Site, backend: Web Service) |
| **Domain** | Render-assigned URL until domain is purchased |
| **Backend URL Placeholder** | `https://learnly-api.onrender.com` (update when known) |
| **Frontend URL Placeholder** | `https://learnly.onrender.com` (update when known) |

### User Roles
| Role | Description |
|---|---|
| `student` | Core user. Interacts with Lumi, takes quizzes, uploads chapters |
| `teacher` | Creates quizzes, uploads content, monitors students |
| `parent` | View-only. Tracks child progress. Optional for Builder tier (18+) |

### Learning Tiers (age-gated, auto-assigned)
| Tier | Age | Description |
|---|---|---|
| `sprout` | 3–8 | Rhymes, ABCs, YouTube videos, voice-first |
| `scholar` | 9–14 | NCERT + KSEEB, AI tutor, audiobooks, quizzes |
| `achiever` | 15–18 | Board exam prep, PYQs, complex problem solving |
| `builder` | 18–24 | DSA sprints, Beyond Presence mock interviews, placement prep |

---

## 2. ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                         LEARNLY SYSTEM                          │
├───────────────────┬─────────────────────────────────────────────┤
│   FRONTEND (PWA)  │              BACKEND (FastAPI)              │
│   React 18 + Vite │                                             │
│   Render Static   │   Render Web Service (Python 3.11)          │
│                   │                                             │
│  ┌─────────────┐  │  ┌──────────────────────────────────────┐  │
│  │ React Pages │  │  │ Routers                              │  │
│  │ + Zustand   │◄─┼─►│ /auth /lumi /chapters /quizzes       │  │
│  │ + Axios     │  │  │ /progress /youtube /interviews       │  │
│  └─────────────┘  │  └──────────────┬───────────────────────┘  │
│                   │                 │                           │
│  ┌─────────────┐  │  ┌──────────────▼───────────────────────┐  │
│  │ IndexedDB   │  │  │ Services                             │  │
│  │ (offline    │  │  │ gemini.py | sarvam.py | audiobook.py │  │
│  │  cache)     │  │  │ youtube.py | beyondpresence.py       │  │
│  └─────────────┘  │  └──────────────┬───────────────────────┘  │
│                   │                 │                           │
└───────────────────┴─────────────────┼───────────────────────────┘
                                      │
              ┌───────────────────────▼───────────────────────┐
              │              EXTERNAL SERVICES                │
              ├───────────────┬───────────────────────────────┤
              │ Supabase      │ Google Gemini 2.0 Flash       │
              │ (PostgreSQL + │ Sarvam AI (TTS/STT)           │
              │  Auth +       │ YouTube Data API v3           │
              │  Storage)     │ Beyond Presence (avatars)     │
              └───────────────┴───────────────────────────────┘
```

### Data Flow — Lumi Chat (Online)
```
Student types → Frontend → POST /api/v1/lumi/chat → 
  Fetch session from Supabase → Build tier prompt → 
  Call Gemini 2.0 Flash → Append to session → 
  Return response → Frontend renders bubble → 
  Optional: POST /api/v1/lumi/tts → Sarvam Bulbul → 
  Audio stream → Browser plays
```

### Data Flow — Chapter Audiobook
```
Student uploads file → POST /api/v1/chapters/upload (multipart) →
  Save to Supabase Storage 'chapters' bucket →
  Create DB row (status='processing') →
  Return chapter_id immediately →
  BackgroundTask: Extract text (PyMuPDF or Gemini Vision) →
  Gemini: convert to audiobook prose →
  Sarvam Bulbul: text → audio file →
  Save audio to Supabase Storage 'audiobooks' bucket →
  Update chapter row (status='ready', audiobook_url, duration_seconds) →
  Frontend polls GET /api/v1/chapters/{id}/status every 3s →
  On 'ready': navigate to player
```

### Data Flow — Offline Mode (Sprint 2)
```
On network loss: IndexedDB serves cached content →
  Lumi chat switches to llama.cpp (Gemma 2B GGUF, loaded in-process) →
  Sarvam STT replaced by Whisper.cpp →
  Background Sync API queues messages →
  On reconnect: flush queue to backend
```

---

## 3. REPOSITORY STRUCTURE

Use a **monorepo** with two workspaces:

```
learnly/
├── guide.md                          ← THIS FILE. Never delete or modify.
├── .gitignore
├── README.md
│
├── learnly-frontend/                 ← React 18 PWA
│   ├── public/
│   │   ├── assets/
│   │   │   └── logo/
│   │   │       ├── logo-full.png     ← Icon + wordmark (provided by user)
│   │   │       └── logo-icon.png     ← Icon only (generate from logo-full.png)
│   │   ├── manifest.webmanifest
│   │   └── robots.txt
│   ├── src/
│   │   ├── api/
│   │   │   ├── supabase.ts           ← Supabase client singleton
│   │   │   ├── axios.ts              ← Axios instance with interceptors
│   │   │   ├── lumi.api.ts           ← All Lumi-related API calls
│   │   │   ├── chapters.api.ts       ← Chapter upload/fetch
│   │   │   ├── quizzes.api.ts        ← Quiz CRUD + attempts
│   │   │   ├── progress.api.ts       ← Progress + weekly report
│   │   │   └── youtube.api.ts        ← YouTube search (Sprout tier)
│   │   ├── components/
│   │   │   ├── ui/                   ← Primitive components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Tag.tsx
│   │   │   │   ├── ProgressBar.tsx
│   │   │   │   ├── ProgressRing.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   └── Modal.tsx
│   │   │   ├── lumi/                 ← Lumi-specific components
│   │   │   │   ├── LumiAvatar.tsx    ← Avatar with pulse ring animation
│   │   │   │   ├── LumiChat.tsx      ← Chat bubble renderer
│   │   │   │   ├── LumiTyping.tsx    ← Three-dot typing indicator
│   │   │   │   └── LumiSuggestions.tsx ← Suggested prompt chips
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.tsx     ← Sidebar + main area wrapper
│   │   │   │   ├── Navbar.tsx        ← Landing page nav
│   │   │   │   ├── Sidebar.tsx       ← App sidebar (role-aware)
│   │   │   │   ├── BottomNav.tsx     ← Mobile bottom nav
│   │   │   │   └── PageWrapper.tsx   ← Page-level padding/scroll
│   │   │   └── shared/
│   │   │       ├── SubjectTag.tsx
│   │   │       ├── StatusBadge.tsx
│   │   │       ├── TierBadge.tsx
│   │   │       ├── AgeScrollPicker.tsx
│   │   │       ├── LanguageGrid.tsx
│   │   │       └── Waveform.tsx      ← Audiobook waveform visualizer
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useLumi.ts
│   │   │   ├── useAudiobook.ts
│   │   │   ├── useQuiz.ts
│   │   │   ├── useProgress.ts
│   │   │   ├── useOffline.ts         ← Network status detection
│   │   │   └── useSpeech.ts          ← Web Speech API wrapper
│   │   ├── pages/
│   │   │   ├── landing/
│   │   │   │   └── LandingPage.tsx
│   │   │   ├── auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   └── Signup.tsx
│   │   │   ├── onboarding/
│   │   │   │   ├── OnboardingController.tsx
│   │   │   │   ├── RoleSelect.tsx
│   │   │   │   ├── AgeLanguage.tsx
│   │   │   │   └── LumiIntro.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── StudentDashboard.tsx
│   │   │   │   ├── TeacherDashboard.tsx
│   │   │   │   └── ParentDashboard.tsx
│   │   │   ├── lumi/
│   │   │   │   └── LumiChatPage.tsx
│   │   │   ├── audiobook/
│   │   │   │   ├── ChapterList.tsx
│   │   │   │   ├── ChapterUpload.tsx
│   │   │   │   ├── ChapterProcessing.tsx
│   │   │   │   └── AudiobookPlayer.tsx
│   │   │   ├── quiz/
│   │   │   │   ├── QuizList.tsx
│   │   │   │   ├── QuizCreate.tsx    ← Teacher only
│   │   │   │   ├── QuizTake.tsx
│   │   │   │   └── QuizResults.tsx
│   │   │   ├── sprout/
│   │   │   │   └── SproutHome.tsx    ← YouTube video browser (Sprint 2)
│   │   │   └── builder/
│   │   │       ├── DSASprint.tsx     ← Sprint 2
│   │   │       ├── MockInterview.tsx ← Beyond Presence (Sprint 4)
│   │   │       └── InterviewResults.tsx
│   │   ├── store/
│   │   │   ├── authStore.ts          ← User, session, role
│   │   │   ├── lumiStore.ts          ← Chat sessions, messages, context
│   │   │   ├── progressStore.ts      ← Streak, subject progress
│   │   │   └── offlineStore.ts       ← Sync queue, offline status
│   │   ├── types/
│   │   │   └── index.ts              ← ALL TypeScript interfaces here
│   │   ├── utils/
│   │   │   ├── helpers.ts            ← getTierFromAge, formatDuration, etc.
│   │   │   ├── constants.ts          ← INDIAN_LANGUAGES, SUBJECTS, etc.
│   │   │   ├── offline.ts            ← IndexedDB helpers
│   │   │   └── validators.ts         ← Form validation
│   │   ├── styles/
│   │   │   └── globals.css           ← Tailwind base + font imports
│   │   ├── App.tsx                   ← Router + route definitions
│   │   └── main.tsx                  ← React root mount
│   ├── .env.local                    ← Never commit. Git-ignored.
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── learnly-backend/                  ← FastAPI
    ├── app/
    │   ├── main.py                   ← FastAPI app, CORS, router registration
    │   ├── config.py                 ← Pydantic Settings from .env
    │   ├── database.py               ← Supabase client + async engine
    │   ├── dependencies.py           ← get_current_user, require_role
    │   ├── models/
    │   │   ├── __init__.py
    │   │   ├── user.py
    │   │   ├── chapter.py
    │   │   ├── quiz.py
    │   │   └── progress.py
    │   ├── schemas/
    │   │   ├── __init__.py
    │   │   ├── user.py
    │   │   ├── lumi.py
    │   │   ├── chapter.py
    │   │   ├── quiz.py
    │   │   └── progress.py
    │   ├── routers/
    │   │   ├── __init__.py
    │   │   ├── auth.py
    │   │   ├── lumi.py
    │   │   ├── chapters.py
    │   │   ├── quizzes.py
    │   │   ├── progress.py
    │   │   └── youtube.py
    │   └── services/
    │       ├── __init__.py
    │       ├── gemini.py             ← Gemini API wrapper
    │       ├── sarvam.py             ← Sarvam TTS + STT
    │       ├── audiobook.py          ← Chapter → audiobook pipeline
    │       ├── youtube.py            ← YouTube Data API
    │       └── beyondpresence.py     ← Mock interview API (Sprint 4)
    ├── .env                          ← Never commit. Git-ignored.
    ├── requirements.txt
    ├── Procfile                      ← For Render: web: gunicorn ...
    └── runtime.txt                   ← python-3.11.0
```

---

## 4. TECH STACK — EXACT VERSIONS

### Frontend
```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "react-router-dom": "^6.26.0",
  "typescript": "^5.5.0",
  "vite": "^5.4.0",
  "tailwindcss": "^3.4.10",
  "framer-motion": "^11.3.0",
  "reactbits": "latest",
  "zustand": "^4.5.4",
  "axios": "^1.7.3",
  "@supabase/supabase-js": "^2.45.0",
  "vite-plugin-pwa": "^0.20.0",
  "lucide-react": "^0.436.0",
  "workbox-window": "^7.1.0"
}
```

### Backend
```
fastapi==0.112.0
uvicorn[standard]==0.30.6
gunicorn==22.0.0
sqlalchemy[asyncio]==2.0.32
asyncpg==0.29.0
supabase==2.7.2
python-dotenv==1.0.1
httpx==0.27.0
python-multipart==0.0.9
google-generativeai==0.7.2
PyMuPDF==1.24.9
Pillow==10.4.0
pydantic==2.8.2
pydantic-settings==2.4.0
python-jose[cryptography]==3.3.0
```

### Render Configuration
- **Frontend**: Static Site. Build: `cd learnly-frontend && npm install && npm run build`. Publish: `learnly-frontend/dist`
- **Backend**: Web Service. Runtime: Python 3.11. Start: `cd learnly-backend && gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT`

---

## 5. BRAND & DESIGN SYSTEM

### Color Tokens (use these exact hex values everywhere)
```css
:root {
  --cream:      #FAF9F6;   /* Primary app background */
  --white:      #FFFFFF;   /* Cards, modals, elevated surfaces */
  --surface:    #F2F0EA;   /* Secondary panels, AI blocks, sidebar alt */
  --green:      #2D6A4F;   /* PRIMARY ACCENT. All interactive elements. */
  --green-dark: #245c43;   /* Green hover state */
  --sage:       #52B788;   /* Success, progress fills, hover accents */
  --pale:       #E8F5EF;   /* Tag/badge bg, AI container tint */
  --near-black: #1C1C1A;   /* ALL headings */
  --body:       #3D3C3A;   /* All paragraph text */
  --muted:      #6B6860;   /* Captions, placeholders, helper text */
  --disabled:   #A8A49C;   /* Disabled states */
  --border:     #E4E1D8;   /* Default borders and dividers */
  --border-mid: #C8C4B8;   /* Hover borders, focused borders */
  --dark:       #111210;   /* Footer, dark sections */
  --amber:      #D97706;   /* Warnings, due dates, streaks ONLY */
  --red:        #C0392B;   /* Errors, destructive actions ONLY */
}
```

### Tailwind Config Extension (tailwind.config.js)
```js
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF9F6',
        surface: '#F2F0EA',
        green: { DEFAULT: '#2D6A4F', dark: '#245c43' },
        sage: '#52B788',
        pale: '#E8F5EF',
        'near-black': '#1C1C1A',
        muted: '#6B6860',
        border: '#E4E1D8',
        'border-mid': '#C8C4B8',
        brand: { dark: '#111210', amber: '#D97706', red: '#C0392B' }
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'serif'],
        sans: ['"DM Sans"', 'system-ui'],
        heading: ['Satoshi', 'system-ui'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
        pill: '50px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.09)',
        'green-glow': '0 0 0 3px rgba(45,106,79,0.12)',
      }
    }
  }
}
```

### Typography Rules
| Use case | Font | Weight | Size | Notes |
|---|---|---|---|---|
| Hero headlines | Instrument Serif | 400 (Italic for accent) | 52–72px | Landing page only |
| Page/section headings H1 | Satoshi | 700 | 36px | |
| Card titles H2 | Satoshi | 600 | 22–26px | |
| Sub-headings H3 | Satoshi | 600 | 18–20px | |
| Body text | DM Sans | 400 | 15–16px | line-height 1.65 |
| Small / caption | DM Sans | 400 | 12–13px | color: muted |
| Labels / tags | Satoshi | 700 | 10–11px | UPPERCASE, tracking 0.08em |
| AI / code blocks | JetBrains Mono | 400 | 12–13px | bg: surface |

### Component Anatomy — Never Deviate

**Button — Primary**
```
bg: #2D6A4F | text: white | font: Satoshi SemiBold 14px
padding: 11px 22px | border-radius: 8px | height: 44–54px
hover: bg #245c43, translateY(-1px), shadow 0 6px 20px rgba(45,106,79,0.2)
active: scale(0.98)
disabled: bg #E4E1D8, text #A8A49C, cursor not-allowed
```

**Button — Secondary (Outlined)**
```
bg: transparent | border: 1.5px solid #2D6A4F | text: #2D6A4F
hover: bg #E8F5EF
same sizing as primary
```

**Button — Ghost**
```
bg: transparent | border: none | text: #3D3C3A
hover: bg #F2F0EA, color #1C1C1A
```

**Input Field**
```
bg: #FAF9F6 | border: 1px solid #E4E1D8 | radius: 8px
padding: 10px 14px | font: DM Sans 15px | height: 48px
focus: border #2D6A4F + box-shadow 0 0 0 3px rgba(45,106,79,0.12)
error: border #C0392B + 12px red helper text below
placeholder: color #A8A49C
```

**Card — Default**
```
bg: white | border: 1px solid #E4E1D8 | radius: 12px
shadow: 0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)
padding: 20–24px
hover: translateY(-2px), shadow 0 4px 24px rgba(0,0,0,0.09), border #C8C4B8
transition: all 180ms ease
```

**Card — AI Content**
```
bg: #F2F0EA | border-left: 3px solid #2D6A4F | radius: 10px
padding: 16px 20px | no outer shadow
label: "✦ Lumi" 11px Satoshi Bold caps Forest Green at top-left
```

**AI Message Bubble**
```
bg: white | border: 1px solid #E4E1D8
border-radius: 4px 14px 14px 14px | padding: 14px 16px
font: DM Sans 15px near-black | line-height 1.65
prefix: ✦ spark icon 10px Forest Green
```

**Student Message Bubble**
```
bg: #E8F5EF | border-radius: 14px 4px 14px 14px
padding: 14px 16px | font: DM Sans 15px | color: #2D6A4F
```

### Subject Color Map (for tags only — not page colors)
```
Maths:          bg #EFF6FF, text #1D4ED8
Science:        bg #ECFDF5, text #065F46
English:        bg #F5F3FF, text #5B21B6
Social Studies: bg #FFFBEB, text #92400E
Kannada:        bg #FFF7ED, text #9A3412
Others:         bg #E8F5EF, text #2D6A4F
```

### Spacing System
Base unit: 4px. Only use multiples: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128px`

---

## 5A. WORLD-CLASS UI DESIGN STANDARDS

> This section is **non-negotiable**. Every screen Antigravity generates must meet these standards. Mediocre UI is not acceptable. If a component looks generic, rebuild it.

### Design Identity in One Sentence
Learnly's UI feels like **Notion's calm discipline meets Canva's warmth** — restrained, warm, intelligent. Every screen must feel like it was made specifically for that student. Not a template. Not a generic SaaS dashboard.

### The Aesthetic Direction
- **Primary feeling**: Calm authority. Like the best teacher you ever had, built into software.
- **What it is NOT**: No purple gradients. No neon. No rounded blobs. No generic card-grid sameness. No Inter font. No corporate sterility. No childish bubble UI.
- **Single accent discipline**: Forest Green `#2D6A4F` is the ONLY interactive color in the entire app. One accent. Used consistently. This discipline is what makes the UI feel premium.
- **Background warmth**: Never pure white `#FFFFFF` at the page level. Always cream `#FAF9F6`. Cards are white. Pages are cream. This distinction is mandatory.

### Typography as a Design Element
Typography is the primary design vehicle. Use it with intention:

```
RULE 1: Instrument Serif (display) only appears in hero/marketing contexts.
        NEVER in forms, tables, dashboards, or functional UI.

RULE 2: Satoshi is for all headings and labels inside the app.
        It must feel geometric and considered — not the default.

RULE 3: DM Sans is for all body text. It should disappear — 
        draw zero attention to itself, just be readable.

RULE 4: JetBrains Mono ONLY for AI content blocks and code.
        Always on surface #F2F0EA background with green left border.

RULE 5: Never mix more than 2 typefaces on a single screen.
        Instrument Serif is NEVER mixed with JetBrains Mono.
```

**Type Scale — commit to this, never deviate:**
```
Hero Display:  72px / Instrument Serif 400 / line-height 1.0 / tracking -0.025em
H1:            36px / Satoshi 700 / line-height 1.15 / tracking -0.015em
H2:            26px / Satoshi 600 / line-height 1.25 / tracking -0.01em
H3:            20px / Satoshi 600 / line-height 1.35
H4:            17px / Satoshi 500 / line-height 1.4
Body Large:    17px / DM Sans 400 / line-height 1.65
Body:          15px / DM Sans 400 / line-height 1.65
Small:         13px / DM Sans 500 / line-height 1.5
Caption:       12px / DM Sans 400 / line-height 1.4 / color muted
Label/Tag:     11px / Satoshi 700 / UPPERCASE / tracking 0.08em
```

### Spacing Philosophy
**Generous whitespace is a feature, not waste.** Every section needs room to breathe.
```
Between major page sections:    80–120px
Between cards in a grid:        14–16px
Card internal padding:          20–24px (compact: 16px, featured: 32px)
Sidebar nav item height:        44px
Button height:                  44px (compact) / 54px (primary CTA)
Input height:                   48px
Form label to input gap:        8px
Section label to heading gap:   12px
```

### Animation Language — ReactBits + Framer Motion

**Page Load Sequence (must follow this order for every public-facing page):**
```
0ms:    Navbar fades in (opacity 0→1, 200ms)
150ms:  Page eyebrow tag BlurFade
300ms:  Main headline WordPullUp (each word staggered 70ms)
600ms:  Subheading BlurFade
800ms:  CTA buttons BlurFade (staggered 100ms apart)
900ms+: Supporting elements (social proof, cards, mock UI)
Total reveal: under 1.4 seconds
```

**Scroll-triggered animations:**
- Use `Intersection Observer` — trigger ONCE as element enters viewport at 15% threshold
- `BlurFade`: default entry animation for cards, paragraphs, images
- `NumberTicker`: for all stat numbers (animate 0 → final value)
- `WordPullUp`: for section headlines only
- `GradualSpacing`: for one-liner feature statements
- `Marquee`: testimonials section only (pauseOnHover, speed=30)
- `BorderBeam`: hero mock UI card only

**Hover states — element-level ONLY (no cursor effects ever):**
```
Card hover:           translateY(-2px), shadow deepens, border lightens to #C8C4B8
Primary button hover: bg darkens to #245c43, translateY(-1px), green shadow
Link hover:           color shifts to Forest Green, 150ms ease, no underline
Nav item hover:       bg shifts to #F2F0EA, color near-black
Dark card hover:      bg rgba(45,106,79,0.15), border rgba(82,183,136,0.3)
All transitions:      150–200ms ease — never 0ms, never 500ms+
```

**What NEVER moves:**
- Background blobs / gradients (purely decorative, static)
- Logo
- Section dividers
- Any element on scroll (no parallax)

### Landing Page — Section-by-Section UI Rules

**Section 01 — Navbar:**
Sticky. On scroll >60px: `backdrop-filter: blur(12px)` + bottom border appears. Transition 200ms. Logo left, links center (desktop), CTAs right. Mobile: hamburger → full-screen cream overlay with large stacked links.

**Section 02 — Hero:**
Two-column split. Content left (55%), mock UI card right (45%). Card has:
- `transform: rotate3d(0.5, -1, 0, 8deg)` — subtle 3D tilt, CSS only, static
- `BorderBeam` animated border (green, 3s loop)
- Shows actual Lumi chat UI with audiobook player — not abstract illustration
Content: eyebrow tag → `WordPullUp` headline → subhead → CTA row → social proof avatars.
Background: two large radial-gradient blobs (Forest Green at 6% opacity, blur 120px). Static. No movement.

**Section 03 — Stats Bar:**
Full-width Forest Green `#2D6A4F` background. 4 stats with `NumberTicker`. Vertical 1px dividers between stats at rgba(255,255,255,0.15). Nothing else.

**Section 04 — Problem:**
Cream background. Centered max-width 800px. Editorial serif headline (Instrument Serif, two lines). 3 pain point cards in a row, each `BlurFade` staggered 150ms. Cards have large muted number (01/02/03) as decorative background element at 10% opacity.

**Section 05 — Meet Lumi:**
Near-black `#111210` background — the contrast moment. Dark section creates visual rhythm break. Lumi avatar with CSS pulse ring. Tier cards on dark background with glass-morphism feel: `rgba(255,255,255,0.04)` bg, white-tinted borders.

**Section 06 — Features (3 panels):**
Alternating layout (content left / mock UI right, then flip). Feature numbers (01/02/03) in 80px Satoshi at 10% opacity — decorative. Mock UIs are pixel-accurate representations of actual app screens. Not illustrations. Real UI rendered as mockups.

**Section 07 — Testimonials:**
Surface `#F2F0EA` background. `Marquee` scroll. Cards are white with real-feeling quotes. No generic praise — specific, believable, outcome-focused.

**Section 08 — Pricing:**
Featured card (Student Premium) has `scale(1.02)` on desktop, Forest Green top border 3px, elevated shadow. Creates clear visual hierarchy.

**Section 09 — Final CTA:**
Forest Green full-width. `WordPullUp` headline in white. Two buttons: white fill (primary) + white outline (secondary). Simple. Maximum conversion.

**Section 10 — Footer:**
Near-black `#111210`. 4 columns. "Made in India 🇮🇳" in small text. Minimal.

### App Screens — UI Quality Rules

**Sidebar:**
Never let the sidebar feel like an afterthought. It is a design element.
- Active item: pale sage bg `#E8F5EF` + left bar 3px Forest Green. The left bar is the accent.
- Logo at top must use `logo-full.png` at exactly 24px height
- "Ask Lumi" button at bottom must always be visible — it's the most important action

**Dashboard Cards:**
Every card must have a clear visual hierarchy: number/metric at top (large, colored) → label below (small, muted). No card should require reading to understand. The data should be scannable in under 1 second.

**Lumi Chat:**
The chat interface is the heart of the product. Every design decision here must prioritize making Lumi feel alive and warm.
- ✦ spark before every Lumi message — this is Lumi's visual signature
- Typing indicator: 3 sage dots, staggered opacity pulse. This must feel organic, not robotic.
- Suggested prompts: pill-shaped, scrollable horizontally. Appear only on empty state and after each Lumi response.
- The input area: microphone button left (prominent), text field center (auto-grow), send button right (activates only on text present)

**Audiobook Player:**
This is the signature screen. It must feel premium.
- Waveform SVG: 40 bars, randomized heights. Animated bars at playback position. Color divide: past = Forest Green, future = `#E4E1D8`.
- Player controls centered, balanced, generous spacing
- Speed pill: understated — not a dropdown, just a tap-cycle pill
- Lumi panel below: clear visual divider (4px drag handle), header, then chat

**Forms and Inputs:**
Every input field must have 3 visible states: default, focused (green glow), error (red border + message below). No exception. Forms that only show one state feel broken.

**Empty States:**
Never show a blank area. Always: minimal line-art icon (NOT emoji, NOT illustration) + heading + subtext + action button. Line-art icon in muted gray only.

**Loading States:**
Always show skeleton screens (shimmer effect, `#F2F0EA` base, animated gradient). Never show spinners in the middle of a page. Spinners are only acceptable inside buttons.

**Toasts:**
Bottom-center position. 320px max-width. White bg, green left border for success, red for error, amber for warning. DM Sans 14px. Auto-dismiss 4 seconds. Slide up + fade in animation.

### Mobile UI Rules
- Sidebar collapses to bottom navigation (5 icons max)
- Bottom nav: white bg, 1px top border `#E4E1D8`, 64px height, icons 24px, labels 10px
- Active bottom nav item: Forest Green icon + Forest Green label, no indicator bar needed
- All touch targets: minimum 44×44px
- Typography scales down: H1 → 28px on mobile, Hero → 40px on mobile
- Cards go full-width (minus 16px horizontal margin) on mobile
- Horizontal scroll rows (subjects, testimonials, suggestions) must have visible scroll momentum
- Never show desktop 2-column grids on mobile — always stack vertically

### The Non-Negotiable UI Checklist
Before Antigravity submits any screen, it must verify:
```
□ Is the background cream (#FAF9F6) at page level, white only for cards?
□ Is Forest Green the ONLY interactive/accent color? No purple, no blue buttons?
□ Does every card have the correct shadow and hover state?
□ Does every button have the correct height (44px min), radius (8px), and hover?
□ Is the typography using Satoshi for headings, DM Sans for body?
□ Is there NO custom cursor, NO mouse-follow effect?
□ Do all hover effects use CSS transitions (150–200ms ease)?
□ Is every loading state showing a skeleton, not a blank?
□ Is every empty state showing icon + text + action?
□ Does mobile layout use bottom nav instead of sidebar?
□ Is the Lumi avatar using the ✦ spark or logo-icon.png, never a generic bot icon?
□ Are all animations using ReactBits or Framer Motion (no custom JS loops)?
```

---

## 6. LOGO & IMAGE ASSETS

### Existing Logo Files
```
public/assets/logo/logo-full.png   ← The full logo: icon + "Learnly" wordmark in one image
public/assets/logo/logo-icon.png   ← GENERATE THIS: icon only, cropped from logo-full.png
```

### Image Generation Instructions for Antigravity

**Generate `logo-icon.png` (App Icon)**
```
Take the left portion of logo-full.png containing only the geometric spark/book icon. 
Output as a square PNG (512×512px) with transparent background.
Place the icon centered with 10% padding on all sides.
This is used for: PWA icon, favicon, Supabase avatar placeholder, Lumi avatar base.
```

**Generate PWA Icons**
```
From logo-icon.png, generate:
- icon-192.png: 192×192px, Forest Green (#2D6A4F) background, white spark centered
- icon-512.png: 512×512px, same treatment
- favicon.ico: 32×32px version
Place all in: public/assets/icons/
```

**Generate Lumi Avatar Base**
```
A 100×100px circular image. Forest Green (#2D6A4F) solid fill circle. 
Centered inside: the spark/leaf icon from the Learnly logo, in pure white, 
scaled to 50% of circle diameter. Transparent background outside circle.
Save as: public/assets/lumi-avatar.png
```

**Generate OG / Social Image**
```
1200×630px image for social sharing.
Background: Forest Green (#2D6A4F).
Center: Learnly logo-full.png (white version of wordmark if possible, else as-is) scaled to 40% width.
Below logo: "Learn further." in Instrument Serif Italic 48px, rgba(255,255,255,0.75).
Bottom right: subtle spark pattern (10–15 small white ✦ marks, 8% opacity).
Save as: public/assets/og-image.png
```

### Logo Usage Rules
- On cream/white background: use `logo-full.png` as-is
- On Forest Green background: regenerate or overlay with white tint filter (CSS: `filter: brightness(0) invert(1)`)
- Never stretch or distort the logo
- Never place on backgrounds other than cream, white, or Forest Green
- Minimum width: 120px for logo-full, 32px for logo-icon

---

## 7. DATABASE SCHEMA

Run this in exact order in Supabase SQL Editor:

```sql
-- ══════════════════════════════════════
-- EXTENSIONS
-- ══════════════════════════════════════
create extension if not exists "uuid-ossp";

-- ══════════════════════════════════════
-- PROFILES (base user table)
-- ══════════════════════════════════════
create table public.profiles (
  id                 uuid references auth.users(id) on delete cascade primary key,
  email              text not null unique,
  name               text not null,
  role               text not null check (role in ('student', 'teacher', 'parent')),
  language           text not null default 'hi',
  onboarding_complete boolean default false,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

-- ══════════════════════════════════════
-- STUDENTS
-- ══════════════════════════════════════
create table public.students (
  id             uuid references public.profiles(id) on delete cascade primary key,
  age            integer check (age between 3 and 24),
  tier           text check (tier in ('sprout', 'scholar', 'achiever', 'builder')),
  parent_id      uuid references public.profiles(id),
  streak_days    integer default 0,
  last_active    date default current_date,
  total_xp       integer default 0
);

-- ══════════════════════════════════════
-- TEACHERS
-- ══════════════════════════════════════
create table public.teachers (
  id           uuid references public.profiles(id) on delete cascade primary key,
  subjects     text[] default '{}',
  school_name  text,
  verified     boolean default false
);

-- ══════════════════════════════════════
-- PARENTS
-- ══════════════════════════════════════
create table public.parents (
  id          uuid references public.profiles(id) on delete cascade primary key,
  child_ids   uuid[] default '{}'
);

-- ══════════════════════════════════════
-- CHAPTERS (upload → audiobook)
-- ══════════════════════════════════════
create table public.chapters (
  id                 uuid default uuid_generate_v4() primary key,
  student_id         uuid references public.profiles(id) on delete cascade not null,
  title              text not null,
  subject            text not null,
  language           text not null,
  raw_text           text,
  file_url           text,
  audiobook_url      text,
  processing_status  text default 'uploading'
                     check (processing_status in ('uploading','processing','ready','failed')),
  error_message      text,
  duration_seconds   integer,
  word_count         integer,
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

-- ══════════════════════════════════════
-- LUMI SESSIONS
-- ══════════════════════════════════════
create table public.lumi_sessions (
  id           uuid default uuid_generate_v4() primary key,
  student_id   uuid references public.profiles(id) on delete cascade not null,
  chapter_id   uuid references public.chapters(id) on delete set null,
  messages     jsonb default '[]'::jsonb,
  is_offline   boolean default false,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- Message structure in jsonb array:
-- { "id": "uuid", "role": "lumi"|"student", "content": "string",
--   "timestamp": "iso-string", "is_offline": boolean }

-- ══════════════════════════════════════
-- QUIZZES
-- ══════════════════════════════════════
create table public.quizzes (
  id                  uuid default uuid_generate_v4() primary key,
  title               text not null,
  subject             text not null,
  teacher_id          uuid references public.profiles(id) on delete cascade not null,
  questions           jsonb not null default '[]'::jsonb,
  time_limit_minutes  integer default 20,
  due_date            timestamptz,
  status              text default 'draft' check (status in ('draft', 'published')),
  target_tier         text,
  created_at          timestamptz default now()
);

-- Question structure in jsonb array:
-- { "id": "uuid", "question": "string", "options": ["a","b","c","d"], "correct_index": 0 }

-- ══════════════════════════════════════
-- QUIZ ATTEMPTS
-- ══════════════════════════════════════
create table public.quiz_attempts (
  id                  uuid default uuid_generate_v4() primary key,
  quiz_id             uuid references public.quizzes(id) on delete cascade not null,
  student_id          uuid references public.profiles(id) on delete cascade not null,
  answers             integer[] not null,
  score               numeric(5,2),
  correct_count       integer,
  time_taken_seconds  integer,
  completed_at        timestamptz default now(),
  unique(quiz_id, student_id)  -- one attempt per quiz per student (relax in sprint 2)
);

-- ══════════════════════════════════════
-- PROGRESS EVENTS
-- ══════════════════════════════════════
create table public.progress_events (
  id           uuid default uuid_generate_v4() primary key,
  student_id   uuid references public.profiles(id) on delete cascade not null,
  event_type   text not null,
  -- event_type values: 'quiz_completed' | 'chapter_uploaded' | 'chapter_listened'
  --                    | 'lumi_session' | 'streak_updated' | 'login'
  subject      text,
  score        numeric(5,2),
  metadata     jsonb default '{}'::jsonb,
  created_at   timestamptz default now()
);

-- ══════════════════════════════════════
-- ROW LEVEL SECURITY
-- ══════════════════════════════════════
alter table public.profiles        enable row level security;
alter table public.students        enable row level security;
alter table public.teachers        enable row level security;
alter table public.parents         enable row level security;
alter table public.chapters        enable row level security;
alter table public.lumi_sessions   enable row level security;
alter table public.quizzes         enable row level security;
alter table public.quiz_attempts   enable row level security;
alter table public.progress_events enable row level security;

-- Profiles: users read/write their own
create policy "own_profile" on public.profiles
  for all using (auth.uid() = id);

-- Students: own row only
create policy "own_student" on public.students
  for all using (auth.uid() = id);

-- Teachers: own row only
create policy "own_teacher" on public.teachers
  for all using (auth.uid() = id);

-- Parents: own row only
create policy "own_parent" on public.parents
  for all using (auth.uid() = id);

-- Chapters: student owns their chapters
create policy "own_chapters" on public.chapters
  for all using (auth.uid() = student_id);

-- Lumi sessions: student owns their sessions
create policy "own_lumi_sessions" on public.lumi_sessions
  for all using (auth.uid() = student_id);

-- Quizzes: teachers own their quizzes; students can read published
create policy "teacher_own_quizzes" on public.quizzes
  for all using (auth.uid() = teacher_id);
create policy "student_read_published" on public.quizzes
  for select using (status = 'published');

-- Quiz attempts: students own their attempts
create policy "own_attempts" on public.quiz_attempts
  for all using (auth.uid() = student_id);

-- Progress: students own their events
create policy "own_progress" on public.progress_events
  for all using (auth.uid() = student_id);

-- ══════════════════════════════════════
-- SUPABASE STORAGE BUCKETS
-- ══════════════════════════════════════
-- Run in Supabase Storage UI:
-- 1. Create bucket "chapters"   → private, 50MB max file size
-- 2. Create bucket "audiobooks" → public,  100MB max file size
-- Storage policies: authenticated users can upload to 'chapters/{user_id}/*'
```

---

## 8. ENVIRONMENT VARIABLES

### Frontend — `learnly-frontend/.env.local`
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:8000/api/v1
# Production: VITE_API_BASE_URL=https://learnly-api.onrender.com/api/v1
```

### Backend — `learnly-backend/.env`
```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key

# AI Services
GEMINI_API_KEY=your-gemini-key
SARVAM_API_KEY=your-sarvam-key
YOUTUBE_API_KEY=your-youtube-key
BEYOND_PRESENCE_API_KEY=your-bp-key

# App
CORS_ORIGINS=http://localhost:5173,https://learnly.onrender.com
SECRET_KEY=your-random-secret-key-min-32-chars
ENVIRONMENT=development

# Offline model (Sprint 2)
GEMMA_MODEL_PATH=./models/gemma-2b-it-q4_k_m.gguf
```

---

## 9. API ARCHITECTURE

### Base URL: `/api/v1`

### Authentication
All protected routes require: `Authorization: Bearer {supabase_jwt_token}`
The backend validates this JWT using the Supabase service key.

**`app/dependencies.py`**
```python
async def get_current_user(authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    # Verify with supabase.auth.get_user(token)
    # Raise 401 if invalid
    # Return user dict with id, email, role

async def require_role(role: str):
    # Returns dependency that checks user.role == role
    # Raise 403 if wrong role
```

### Endpoints — Complete List

#### `POST /auth/sync-profile`
Called after Supabase signup to create profile + role-specific rows.
```
Body: { id, email, name, role }
Response: { profile }
```

#### `GET /auth/me`
Returns full profile + role-specific data.
```
Response: { profile, student? | teacher? | parent? }
```

#### `POST /lumi/chat`
Core Lumi endpoint.
```
Body: {
  session_id: string | null,
  message: string,
  student_id: string,
  tier: "sprout"|"scholar"|"achiever"|"builder",
  language: string,        // e.g. "kn-IN"
  chapter_id: string | null
}
Response: {
  session_id: string,
  response: string,
  is_offline: boolean
}
```

#### `POST /lumi/tts`
```
Body: { text: string, language: string }
Response: audio/mpeg stream (Sarvam Bulbul)
```

#### `GET /lumi/sessions/{student_id}`
Returns session list (no messages, just metadata).

#### `GET /lumi/sessions/{session_id}/messages`
Returns full message array.

#### `POST /lumi/quiz-insight`
```
Body: { quiz_id: string, attempt_id: string, wrong_questions: string[] }
Response: { insight: string }  // max 30 words, Gemini-generated
```

#### `POST /chapters/upload`
Multipart form upload.
```
Fields: file, title, subject, language, student_id
Response: { chapter_id: string }  // immediate, processing happens in background
```

#### `GET /chapters/{student_id}`
Returns all chapters for a student.

#### `GET /chapters/{chapter_id}`
Returns single chapter.

#### `GET /chapters/{chapter_id}/status`
Returns `{ status, audiobook_url?, duration_seconds? }`
Frontend polls this every 3 seconds until status = 'ready'.

#### `GET /quizzes`
Query params: `?role=student&student_id=x` or `?role=teacher&teacher_id=x`

#### `GET /quizzes/{quiz_id}`
Returns quiz with questions.

#### `POST /quizzes`
Teacher only.
```
Body: { title, subject, questions, time_limit_minutes, due_date, status }
```

#### `POST /quizzes/generate-ai`
Teacher only.
```
Body: { topic: string, subject: string, count: int, teacher_id: string }
Response: { questions: QuizQuestion[] }
```

#### `POST /quizzes/{quiz_id}/attempt`
```
Body: { student_id: string, answers: int[], time_taken_seconds: int }
Response: {
  score: number,
  correct_count: number,
  total: number,
  per_question: [{ question, student_answer, correct_answer, is_correct }]
}
```

#### `GET /progress/{student_id}/summary`
Returns: streak_days, chapters_this_week, quiz_avg, subject_progress[]

#### `POST /progress/weekly-report`
```
Body: { student_id: string }
Response: { report: string }  // Gemini-generated, 2 sentences, parent-facing
```

#### `GET /youtube/search`
```
Query: ?q=nursery+rhymes+hindi&max=6
Response: { videos: [{ id, title, thumbnail, duration }] }
```

#### `GET /health`
```
Response: { status: "ok", version: "1.0.0", environment: "production" }
```

---

## 10. FRONTEND ARCHITECTURE

### Routing — `App.tsx`

```
PUBLIC ROUTES (no auth required):
  /                 → LandingPage
  /login            → Login
  /signup           → Signup

PROTECTED ROUTES (wrapped in <ProtectedRoute>):
  /onboarding/role          → RoleSelect
  /onboarding/setup         → AgeLanguage       (students only)
  /onboarding/meet-lumi     → LumiIntro

  /dashboard                → auto-routes by role:
                              student  → StudentDashboard
                              teacher  → TeacherDashboard
                              parent   → ParentDashboard

  /lumi                     → LumiChatPage
  /chapters                 → ChapterList
  /chapters/upload          → ChapterUpload
  /chapters/processing/:id  → ChapterProcessing
  /chapters/:id             → AudiobookPlayer
  /quizzes                  → QuizList
  /quizzes/create           → QuizCreate         (teachers only)
  /quizzes/:id              → QuizTake           (students only)
  /quizzes/:id/results      → QuizResults
  /sprout                   → SproutHome          (sprout tier only)
  /builder/dsa              → DSASprint           (builder tier only)
  /builder/interview        → MockInterview        (builder tier only)
  /builder/interview/results/:id → InterviewResults
```

### ProtectedRoute Logic
```typescript
// Check order (run in sequence, stop at first failure):
1. Is user authenticated? No → redirect to /login?redirect={currentPath}
2. Is profile.onboarding_complete === false?
   - If student AND age is null → redirect to /onboarding/setup
   - Otherwise → redirect to /onboarding/meet-lumi
3. Is route teacher-only and user.role !== 'teacher'? → redirect to /dashboard
4. Is route tier-specific and user.tier doesn't match? → redirect to /dashboard
5. All checks pass → render children
```

### Zustand Stores

**`authStore.ts`**
```typescript
interface AuthState {
  user: Profile | null
  student: Student | null
  teacher: Teacher | null
  parent: Parent | null
  isLoading: boolean
  isAuthenticated: boolean
  signUp: (email, password, name, role) => Promise<void>
  signIn: (email, password) => Promise<void>
  signOut: () => Promise<void>
  fetchProfile: (userId) => Promise<void>
  initialize: () => Promise<void>  // call on app mount
}
```

**`lumiStore.ts`**
```typescript
interface LumiState {
  sessions: LumiSessionMeta[]
  currentSessionId: string | null
  messages: LumiMessage[]
  isLoading: boolean
  isOffline: boolean
  chapterContext: Chapter | null
  startSession: (chapterId?) => Promise<void>
  sendMessage: (text) => Promise<void>
  loadSession: (sessionId) => Promise<void>
  setChapterContext: (chapter) => void
  clearSession: () => void
}
```

**`progressStore.ts`**
```typescript
interface ProgressState {
  streakDays: number
  chaptersThisWeek: number
  quizAverage: number
  subjectProgress: SubjectProgress[]
  fetchSummary: (studentId) => Promise<void>
}
```

### Axios Instance — `api/axios.ts`
```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
})

// Request interceptor: attach Supabase JWT
api.interceptors.request.use(async (config) => {
  const session = await supabase.auth.getSession()
  if (session.data.session?.access_token) {
    config.headers.Authorization = `Bearer ${session.data.session.access_token}`
  }
  return config
})

// Response interceptor: handle 401 → signOut + redirect
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      authStore.getState().signOut()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
```

---

## 11. AI INTEGRATION LAYER

### Gemini 2.0 Flash — `services/gemini.py`

```python
import google.generativeai as genai
from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-2.0-flash-exp")

# SYSTEM PROMPTS BY TIER
PROMPTS = {
  "sprout": """You are Lumi, a warm AI teacher for children aged 3–8. 
    RULES: Always use very short sentences. Use emojis 🌟⭐🎵. 
    Celebrate every answer. Never use words over 2 syllables.
    On wrong answer: say "Good try! Let's try again together 🎵"
    Respond in {language}. Maximum 3 sentences per response.""",

  "scholar": """You are Lumi, a patient AI tutor for students aged 9–14.
    RULES: Explain step-by-step. Use Indian daily life examples.
    Never make the student feel dumb. Gently correct wrong answers.
    Always connect to NCERT or KSEEB chapters when relevant.
    Respond in {language}. Keep responses under 120 words.""",

  "achiever": """You are Lumi, a focused AI tutor for students aged 15–18.
    RULES: Be direct. Prioritize exam accuracy.
    Connect all concepts to NCERT chapters and board exam patterns.
    When wrong: explain exactly why + give correct method.
    Respond in {language}. Use structured answers for complex topics.""",

  "builder": """You are Lumi, a professional AI mentor for engineering students.
    RULES: Speak like a senior engineer. Be precise.
    For DSA: always include time and space complexity.
    For interviews: give critique, not praise.
    Respond primarily in English. Switch to {language} if student asks."""
}

CHAPTER_CONTEXT = """
You have fully read and understood the following textbook chapter.
Answer questions ONLY from this chapter unless explicitly asked otherwise.
If a question is outside the chapter, say: "That's outside this chapter — 
want me to answer from my general knowledge?"

Chapter content:
{chapter_text}
"""

async def chat(tier, language, messages, chapter_text=None):
    system = PROMPTS[tier].format(language=language)
    if chapter_text:
        system += CHAPTER_CONTEXT.format(
            chapter_text=chapter_text[:8000]  # truncate to 8k chars
        )
    # Build conversation history for Gemini
    history = [
        {"role": "user" if m["role"] == "student" else "model", "parts": [m["content"]]}
        for m in messages[:-1]  # exclude latest message
    ]
    chat_session = model.start_chat(history=history, system_instruction=system)
    response = await chat_session.send_message_async(messages[-1]["content"])
    return response.text

async def extract_text_from_image(image_bytes: bytes) -> str:
    # Uses Gemini Vision to OCR textbook images
    img_part = {"mime_type": "image/jpeg", "data": image_bytes}
    response = model.generate_content([
        "Extract all text from this textbook image exactly as written. "
        "Preserve paragraph structure. Return only the text, no commentary.",
        img_part
    ])
    return response.text

async def convert_to_audiobook_prose(raw_text: str) -> str:
    response = await model.generate_content_async(
        f"Convert this textbook chapter into a clear, engaging spoken-word audiobook "
        f"script. Remove all bullet points, headers, and formatting. "
        f"Write in flowing natural prose as if reading aloud to a student. "
        f"Preserve all factual content. Chapter:\n\n{raw_text}"
    )
    return response.text

async def generate_quiz_questions(topic: str, subject: str, count: int) -> list:
    response = await model.generate_content_async(
        f"Generate {count} MCQ questions about '{topic}' for {subject} students. "
        f"Return ONLY valid JSON array with no markdown or preamble: "
        f'[{{"question": "string", "options": ["a","b","c","d"], "correct_index": 0}}]'
    )
    import json
    text = response.text.strip().strip("```json").strip("```").strip()
    return json.loads(text)

async def weekly_report(events_summary: str) -> str:
    response = await model.generate_content_async(
        f"Write a 2-sentence encouraging weekly learning report for a parent. "
        f"Be specific but warm. Max 60 words. Data: {events_summary}"
    )
    return response.text

async def quiz_insight(wrong_questions: list) -> str:
    response = await model.generate_content_async(
        f"In exactly 1 sentence (max 30 words), tell a student what concept "
        f"to review based on these wrong answers: {wrong_questions}"
    )
    return response.text
```

### Sarvam AI — `services/sarvam.py`
```python
import httpx
from app.config import settings

SARVAM_BASE = "https://api.sarvam.ai"

LANGUAGE_CODES = {
  "hi": "hi-IN", "en": "en-IN", "kn": "kn-IN", "ta": "ta-IN",
  "te": "te-IN", "bn": "bn-IN", "mr": "mr-IN", "gu": "gu-IN",
  "pa": "pa-IN", "ml": "ml-IN", "or": "or-IN"
}

async def text_to_speech(text: str, language: str) -> bytes:
    """Calls Sarvam Bulbul TTS. Returns audio bytes (mp3)."""
    lang_code = LANGUAGE_CODES.get(language, "hi-IN")
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{SARVAM_BASE}/text-to-speech",
            headers={"API-Subscription-Key": settings.SARVAM_API_KEY},
            json={
                "inputs": [text[:500]],  # Sarvam limit per call
                "target_language_code": lang_code,
                "speaker": "meera",      # female voice, warm tone
                "pitch": 0,
                "pace": 1.0,
                "loudness": 1.0,
                "enable_preprocessing": True,
                "model": "bulbul:v1"
            },
            timeout=30.0
        )
        response.raise_for_status()
        data = response.json()
        import base64
        audio_b64 = data["audios"][0]
        return base64.b64decode(audio_b64)

# NOTE: For long audiobooks, split text into 500-char chunks,
# call TTS for each, concatenate audio bytes before saving.
```

### Audiobook Pipeline — `services/audiobook.py`
```python
import fitz  # PyMuPDF
from app.services.gemini import extract_text_from_image, convert_to_audiobook_prose
from app.services.sarvam import text_to_speech

async def extract_text(file_bytes: bytes, mime_type: str) -> str:
    if mime_type == "application/pdf":
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        return "\n".join(page.get_text() for page in doc)
    else:  # image
        return await extract_text_from_image(file_bytes)

async def generate_audiobook(raw_text: str, language: str) -> bytes:
    prose = await convert_to_audiobook_prose(raw_text)
    # Split into 500-char chunks for Sarvam
    chunks = [prose[i:i+500] for i in range(0, len(prose), 500)]
    audio_parts = []
    for chunk in chunks:
        part = await text_to_speech(chunk, language)
        audio_parts.append(part)
    return b"".join(audio_parts)
```

### YouTube — `services/youtube.py`
```python
import httpx
from app.config import settings

async def search_videos(query: str, max_results: int = 6) -> list:
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://www.googleapis.com/youtube/v3/search",
            params={
                "part": "snippet",
                "q": query,
                "type": "video",
                "maxResults": max_results,
                "videoDuration": "short",  # under 4 minutes for Sprout
                "safeSearch": "strict",
                "key": settings.YOUTUBE_API_KEY
            }
        )
        items = response.json().get("items", [])
        return [{
            "id": item["id"]["videoId"],
            "title": item["snippet"]["title"],
            "thumbnail": item["snippet"]["thumbnails"]["medium"]["url"],
            "channel": item["snippet"]["channelTitle"]
        } for item in items]
```

---

## 12. PWA & OFFLINE ARCHITECTURE

### `vite.config.ts`
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'assets/logo/**'],
      manifest: {
        name: 'Learnly',
        short_name: 'Learnly',
        description: 'AI-powered learning for every Indian student',
        theme_color: '#2D6A4F',
        background_color: '#FAF9F6',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'assets/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'assets/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        runtimeCaching: [
          { urlPattern: /^https:\/\/learnly-api\.onrender\.com\/api/,
            handler: 'NetworkFirst',
            options: { cacheName: 'api-cache', networkTimeoutSeconds: 5 } },
          { urlPattern: /\.(?:png|jpg|svg|woff2)$/,
            handler: 'CacheFirst',
            options: { cacheName: 'static-assets', expiration: { maxAgeSeconds: 604800 } } }
        ]
      }
    })
  ]
})
```

### Offline Detection — `hooks/useOffline.ts`
```typescript
export function useOffline() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  useEffect(() => {
    const on = () => setIsOffline(false)
    const off = () => setIsOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  return isOffline
}
```

### Offline Strategy (Sprint 1 — graceful degradation)
- If API call fails due to network: show toast "You're offline. Lumi is in limited mode."
- Lumi responds with: "I'm currently offline. I can still help with what I remember from our conversations, but my knowledge is limited right now."
- Downloaded audiobooks continue to play (cached by Workbox)
- Downloaded quizzes can be viewed (cached by Workbox)
- Queue unsent messages in `offlineStore` → flush on reconnect

### Sprint 2 — Full Offline AI
- Download Gemma 2B GGUF model: `gemma-2b-it-q4_k_m.gguf` (~1.5GB)
- Use `llama.cpp` Python bindings or WASM for in-browser inference
- Store model in IndexedDB using `idb` library
- Whisper.cpp WASM for offline STT

---

## 13. FEATURE SPECIFICATIONS

### Feature 1: Authentication
- Supabase Auth (email/password only at launch)
- After signUp: automatically POST to `/auth/sync-profile` to create DB rows
- After signIn: call `/auth/me` to hydrate full profile
- Token refresh: Supabase client handles automatically
- Redirect after login: check `?redirect=` param first, else `/dashboard`

### Feature 2: Onboarding
- Only shown when `profile.onboarding_complete === false`
- Role selection: persists to profile table
- Age selection: custom scroll wheel (NOT a number input)
  - Scroll/swipe gesture: touch events on mobile, wheel event on desktop
  - Arrow keys: ArrowUp/ArrowDown change age
  - Tier badge updates in real-time as age changes (150ms fade transition)
- Language selection: grid of pills, single-select
- Lumi intro: personalized greeting uses student name + tier-specific text
- On complete: PATCH profile.onboarding_complete = true → redirect to /dashboard

### Feature 3: Lumi Chat
- Session lifecycle: start new (no session_id) → get session_id → all subsequent messages use session_id
- Chapter context: if chapter_id present, chapter raw_text is appended to system prompt
- TTS: every Lumi message has a speaker icon. On click: call /lumi/tts → create Audio() → play()
- STT: hold mic button → SpeechRecognition API → onresult fills textarea → auto-send on release
- Offline: show indicator in top bar. Lumi message explains limited mode.
- Empty state: suggested prompts (3 chips) based on tier

### Feature 4: Chapter Upload → Audiobook → Lumi
1. Upload screen: drag-drop or file picker. Accepts PDF and images (jpg, png, webp).
2. Metadata: subject (dropdown from SUBJECTS constant) + chapter name + language (pre-filled from student.language)
3. On submit: POST multipart → receive chapter_id
4. Processing screen: poll GET /chapters/{id}/status every 3000ms
   - 4 animated steps: Reading → Creating audiobook → Adding Lumi context → Ready
   - On status='ready': navigate to /chapters/{id} (player)
   - On status='failed': show error card + "Try again" button
5. Player: HTML5 Audio element (ref), controls mapped to custom UI
   - Waveform: 40 SVG bars, heights randomized on load, color animated with playback position
   - Lumi panel: same as LumiChat but chapter_id is always passed in every request

### Feature 5: Quiz Flow
- **Teacher creates quiz:**
  - Manual: fill title + add questions one by one (MCQ, 4 options, mark correct)
  - AI generate: enter topic + count → Gemini generates questions → teacher reviews → publish
  - Save as draft or publish immediately
- **Student takes quiz:**
  - Timer: circular SVG ring counting down. Amber at 25% left. Red at 10%. Auto-submit at 0.
  - MCQ: tap to select, tap again to deselect. Only one option per question.
  - Skip button: marks as unanswered, can return later (track visited state)
  - Submit: show confirmation modal before final submission
- **Results:**
  - Score calculated server-side
  - Per-question breakdown shown
  - Lumi insight card: calls /lumi/quiz-insight with wrong questions → shows 1-sentence tip
  - "Ask Lumi" button navigates to /lumi with quiz context pre-loaded

### Feature 6: Dashboards
- **Student:** streak, chapters, quiz avg, subjects, continue listening, upcoming quiz
- **Teacher:** student count, active quizzes table, recent activity feed
- **Parent:** child stats card (Forest Green bg), subject progress bars, quiz results, Lumi weekly report
- All dashboards show loading skeletons (shimmer) while data fetches
- Error states: retry button if fetch fails

### Feature 7: Sprout Tier (Sprint 2)
- Replaces standard dashboard with larger UI, bottom nav only
- YouTube search: query = "{subject} for kids in {language}" via /youtube/search
- Lumi character: bigger avatar, speech bubble greeting, animated
- No complex text anywhere — all visual/touch-based

### Feature 8: Builder Tier — Mock Interview (Sprint 4)
- Beyond Presence API: creates interview session → returns session URL/token
- Embed their widget in a full-screen iframe or their React SDK
- Lumi scoring: after session ends, parse transcript → send to Gemini → score 4 dimensions
- Results screen: score breakdown + Lumi feedback paragraph + weak areas tags
- Transcript: collapsible, shown in JetBrains Mono

### Feature 9: Voice Accessibility — Hey Lumi
- Implemented as a global floating button (bottom-right, 56px Forest Green circle, microphone icon)
- Visible on all authenticated pages
- On tap: opens voice mode. Lumi reads current page description aloud via TTS.
- Wake word "Hey Lumi": use Web Speech API continuous recognition
- This is Sprint 3 feature — placeholder button in Sprint 1

---

## 14. CODING STANDARDS

### TypeScript
- Strict mode: `"strict": true` in tsconfig.json
- No `any` types — use `unknown` and narrow, or define proper interfaces
- All interfaces in `src/types/index.ts` — never define inline
- Use `type` for unions, `interface` for objects

### React
- Functional components only — no class components
- Custom hooks for all business logic — never put API calls directly in components
- `useCallback` and `useMemo` only when there is a measurable performance reason
- Loading states: always show `<Skeleton />` component, never blank screens
- Error states: always show retry UI, never silent failures
- `key` props on all list items — use actual IDs, never array index

### API Calls
- All API calls go through the Axios instance in `api/axios.ts` — never use raw `fetch`
- All Supabase calls only happen in: `authStore.ts`, `api/supabase.ts`, and backend services
- Frontend never calls Supabase directly for data (only for auth) — all data goes through FastAPI

### FastAPI
- All routes use `async def`
- All database operations use `await`
- All Pydantic schemas validate input — never trust raw request data
- Return proper HTTP status codes:
  - 200: success with body
  - 201: created
  - 400: bad request (client error)
  - 401: unauthorized
  - 403: forbidden
  - 404: not found
  - 500: internal server error (never expose stack traces to client)
- Background tasks use FastAPI `BackgroundTasks` — never block the request thread

### Naming Conventions
```
Files:          PascalCase for components (Button.tsx), camelCase for utils (helpers.ts)
Components:     PascalCase (LumiAvatar)
Hooks:          camelCase with 'use' prefix (useAuth)
Stores:         camelCase with 'Store' suffix (authStore)
Constants:      SCREAMING_SNAKE_CASE (INDIAN_LANGUAGES)
CSS classes:    Tailwind utility classes only — no custom CSS unless absolutely necessary
API files:      camelCase with .api.ts suffix (lumi.api.ts)
```

### Error Handling Pattern
```typescript
// Always wrap API calls in try/catch
// Always update loading state in finally
// Always show user-facing error, never console.log only

const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState<string | null>(null)

const doSomething = async () => {
  setIsLoading(true)
  setError(null)
  try {
    const result = await someApiCall()
    // handle result
  } catch (err) {
    setError('Something went wrong. Please try again.')
    console.error(err)
  } finally {
    setIsLoading(false)
  }
}
```

### Animation Rules
- Use Framer Motion for page transitions and component mounts
- Use ReactBits for: BlurFade, WordPullUp, BorderBeam, NumberTicker, Marquee, GradualSpacing
- CSS transitions for hover states (never JS for hover)
- NO custom cursor. NO mouse-follow effects. NO cursor-tracking animations.
- All hover effects: element-level only (scale, color, border, shadow)
- Scroll-triggered animations: Intersection Observer (not scroll position listeners)
- Animate IN once on viewport entry — never loop, never re-trigger on scroll back

---

## 15. DEPLOYMENT — RENDER

### Frontend (Static Site)
```
Name:           learnly-frontend
Root Directory: learnly-frontend
Build Command:  npm install && npm run build
Publish Dir:    dist
Node Version:   20
```

Environment variables to set in Render dashboard:
```
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_API_BASE_URL  (set to backend Render URL)
```

### Backend (Web Service)
```
Name:           learnly-api
Root Directory: learnly-backend
Runtime:        Python 3.11
Build Command:  pip install -r requirements.txt
Start Command:  gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
```

Environment variables to set in Render dashboard: all variables from `.env` section above.

### `learnly-backend/Procfile`
```
web: gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
```

### `learnly-backend/runtime.txt`
```
python-3.11.0
```

### CORS Configuration
In `app/main.py`, allow both localhost (dev) and Render URLs (prod):
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
  CORSMiddleware,
  allow_origins=settings.CORS_ORIGINS.split(","),
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)
```

### Supabase Auth Redirect URLs
In Supabase Dashboard → Authentication → URL Configuration:
```
Site URL:             https://learnly.onrender.com
Redirect URLs:        https://learnly.onrender.com/**
                      http://localhost:5173/**
```

---

## 16. SEQUENTIAL BUILD PLAN

Build in EXACTLY this order. Never skip ahead. Confirm each part before proceeding.

```
SPRINT 1 — Foundation (8 weeks)
  Part 1: Project setup, folder structure, TypeScript types, FastAPI scaffold
  Part 2: Supabase schema, RLS, auth system, React Router, Login/Signup pages
  Part 3: Onboarding flow (role select, age/language, Lumi intro)
  Part 4: Lumi chat (backend Gemini integration + frontend chat UI)
  Part 5: Dashboards (Student, Teacher, Parent)
  Part 6: Quiz flow (create, take, results) + Chapter audiobook (upload, process, player)

SPRINT 2 — Offline + Rich Content
  - Gemma 2B GGUF via llama.cpp (offline Lumi)
  - IndexedDB caching + Background Sync
  - Sprout tier YouTube browser
  - Math problem scanner (camera + Gemini Vision)
  - NCERT subject categorization

SPRINT 3 — Voice + Accessibility
  - Sarvam STT full integration (online)
  - Whisper.cpp WASM (offline STT)
  - "Hey Lumi" wake word
  - Full voice accessibility layer (screen reader mode)
  - Lumi TTS for all pages (not just chat)

SPRINT 4 — Builder + Advanced
  - Beyond Presence mock interview integration
  - DSA sprint mode with topic tracking
  - Interview scoring engine
  - Teacher analytics dashboard
  - Parent weekly digest email (Supabase Edge Functions)

SPRINT 5 — Polish + Launch
  - Performance audit (Lighthouse ≥ 90)
  - Accessibility audit (WCAG 2.1 AA)
  - PWA install flow polish
  - Onboarding A/B test
  - Android APK via Capacitor
```

---

## 17. ABSOLUTE RULES FOR ANTIGRAVITY

Read these before every code generation. No exceptions.

1. **Never hallucinate APIs.** If an API endpoint is not listed in Section 9, it does not exist yet. Do not invent endpoints.

2. **Never use placeholder data in production code.** If data is not available, show a loading skeleton or empty state — never hardcode fake names, fake scores, or fake content.

3. **Never put secrets in code.** All keys come from environment variables. Never hardcode any API key, URL, or secret.

4. **Follow the folder structure exactly** as defined in Section 3. Do not create files outside the defined structure without explicit instruction.

5. **Use only the color tokens defined in Section 5.** Never introduce new colors. Forest Green (#2D6A4F) is the only interactive color.

6. **No custom cursor.** No mouse-tracking. No cursor-follow animations. All hover effects are element-level CSS only.

7. **All TypeScript interfaces live in `src/types/index.ts` only.** Never define a type inline in a component.

8. **All API calls go through the Axios instance.** Never use raw `fetch` in the frontend.

9. **Never call Supabase directly from frontend components** for data fetching. Only use Supabase client for auth (session management). All other data flows through FastAPI.

10. **Background tasks in FastAPI must not block the response.** Chapter processing, audiobook generation — all long operations use `BackgroundTasks`.

11. **Every form must have loading, success, and error states.** No form ever submits without feedback.

12. **Mobile-first, always.** Design for 375px width first, then scale up. Bottom nav on mobile, sidebar on desktop ≥768px.

13. **The logo files are at `public/assets/logo/logo-full.png` and `public/assets/logo/logo-icon.png`.** Always reference these paths. If logo-icon.png doesn't exist yet, generate it from logo-full.png.

14. **When in doubt, refer to this guide.** Never assume. Never guess. Re-read the relevant section.

15. **Confirm completion of each Sprint part before starting the next.** Build sequentially. Never parallelize sprint parts.
```

---

*Guide version: 1.0 | Last updated: Sprint 1 planning phase*
*Maintain this file throughout the project. Update version number on each significant change.*