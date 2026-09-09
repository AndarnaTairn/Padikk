<div align="center">

<img src="src/assets/logo.png" alt="Padikk Logo" width="120"/>

#  Padikk

### Transform your syllabus into a gamified learning journey.

A modern study planning application that converts academic syllabi into structured daily learning paths inspired by the motivation and progression mechanics of language learning platforms.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</div>

---

## 🎯 About

Students often receive an entire semester's syllabus as a PDF with little guidance on how to complete it effectively.

**Padikk** transforms that syllabus into a structured, day-by-day learning journey, helping students stay consistent through gamification, visual progress tracking, streaks, achievements, and adaptive study planning.

Rather than asking *"What should I study today?"*, Padikk answers the question automatically.

---

## ✨ Features

### 📄 Smart Syllabus Import

- Upload PDF or TXT syllabus
- Automatic syllabus parsing
- Module and topic detection
- Planned parser review system
- Support for structured academic syllabi

### 🗺 Gamified Learning Journey

- Duolingo-inspired study path
- Daily study quests
- Visual learning progression
- Locked and completed milestones
- Adaptive study scheduling

### 🔥 Motivation System

- Daily streak tracking
- XP rewards
- Achievement badges
- Progress visualization
- Completion celebrations

### 📊 Progress Tracking

- Subject-wise progress
- Module completion
- Study statistics
- Longest streak
- Overall learning analytics

### 📱 Responsive Experience

- Mobile-first design
- Desktop support
- Smooth animations
- Dark & Light themes
- Modern UI built with Tailwind CSS

---

# 🚀 Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React 19 |
| Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router |
| Animations | Framer Motion |
| Icons | Lucide React |
| PDF Parsing | pdf.js |

---

# 🏗 Architecture

```
src/
│
├── assets/
│
├── features/
│   ├── onboarding/
│   ├── dashboard/
│   ├── journey/
│   ├── achievements/
│   ├── profile/
│   └── debug/
│
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   │   ├── parser/
│   │   └── planner/
│   ├── storage/
│   ├── constants/
│   ├── types/
│   └── utils/
│
└── App.tsx
```

---

# ⚙ How It Works

```
Upload Syllabus
        │
        ▼
Extract Text
        │
        ▼
Clean & Normalize
        │
        ▼
Detect Modules
        │
        ▼
Extract Topics
        │
        ▼
Review Structure
        │
        ▼
Generate Journey
        │
        ▼
Daily Study Experience
```

---

# 📸 Screenshots

> Screenshots will be added as development progresses.

- Onboarding
- Journey Map
- Dashboard
- Achievements
- Profile

---

# 🛣 Roadmap

## ✅ Completed

- Project setup
- React + TypeScript + Vite
- Tailwind CSS v4
- Responsive layout
- Navigation
- Onboarding flow
- Subject management
- Basic syllabus upload

---

## 🚧 In Progress

- Improved PDF parser
- Journey generation optimization
- Editable syllabus review
- Parser debugging tools
- Better KTU syllabus extraction

---

## 🔜 Planned

- Adaptive study planner
- Developer mode
- Achievement engine
- XP system
- Daily reminders
- Offline support
- Cloud synchronization
- AI-assisted syllabus parsing
- Multi-university support

---

# 💡 Vision

Padikk aims to become a universal learning companion that converts any syllabus into an engaging, structured, and motivating study experience.

The long-term goal is to help students spend less time planning and more time learning.

---

# 🛠 Development

Clone the repository

```bash
git clone https://github.com/<your-username>/Padikk.git
```

Navigate into the project

```bash
cd Padikk
```

Install dependencies

```bash
npm install
```

Run development server

```bash
npm run dev
```

Build production

```bash
npm run build
```

---

# 🤝 Contributing

Contributions, feature suggestions, bug reports, and discussions are welcome.

If you'd like to contribute:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

---



<div align="center">

### ⭐ If you find this project interesting, consider giving it a star.

Building a better way for students to learn—one topic at a time.

</div>
