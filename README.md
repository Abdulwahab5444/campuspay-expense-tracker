# 🎓 CampusPay — Smart Student Expense Tracker & Financial Copilot

> An intelligent, offline-first personal finance platform built specifically for the unique budgeting realities of college and university students.

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple.svg)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 💡 The Problem

Traditional budgeting apps (Mint, YNAB, Excel sheets) fail college students:
1. **Irregular Cashflow**: Students don't have predictable bi-weekly salaries; they manage monthly allowances, scholarships, or part-time stipends.
2. **"End-of-Month Deficit Syndrome"**: Spending freely during the first week and surviving on instant noodles during exam week.
3. **Roommate & Canteen Debt Friction**: Splitting rent, utilities, and canteen bills creates awkward follow-ups and uncollected dues.
4. **High Friction Data Entry**: Students are busy; manual entry of every ₹20 chai or photocopy slip gets abandoned quickly.

---

## 🚀 Key Innovations & Supercharged Features

### 1. 🤖 Campus AI Financial Coach
- **Dynamic Heuristic Engine**: Detects spending patterns unique to student life:
  - *Weekend Social Surge Warning* (flags if >35% of funds are spent on Fri–Sun).
  - *Micro-Transaction & Chai Audit* (aggregates small ₹20–₹80 canteen snacks that quietly drain budgets).
  - *Emergency Thrifty Mode* (triggers actionable survival tips if daily allowance drops below threshold).
- **Interactive "Ask Coach" Prompts**: Instant contextual answers to questions like:
  - *"How can I save ₹1,500 this month?"*
  - *"Can I afford a dinner outing this weekend?"*
  - *"Where is my money leaking the fastest?"*

### 2. ⚡ Instant UPI QR Settlement for Bill Splitting
- **Peer-to-Peer Zero Friction**: Roommate and group expenses generate dynamic **UPI Payment QR Codes** (`upi://pay?pa=...&am=...`).
- Roommates scan straight from Google Pay, PhonePe, Paytm, or BHIM.
- **One-Click WhatsApp Reminders**: Pre-formatted polite split breakdown sent directly to group chats.
- **Interactive Settlement Toggles**: Tap any participant to mark them as paid/settled, or log your personal share directly as an expense.

### 3. 📷 AI Receipt Scanner (OCR Auto-Fill)
- Upload or drag-and-drop paper receipts, canteen slips, or bookstore invoices.
- **Live Scanning Laser Animation**: Visual feedback while simulating neural contour detection and OCR.
- **Auto-Extracts**: Item title, total amount, transaction date, and predicted category.
- **One-Click Demo Presets**: Includes preloaded slips (Campus Canteen, Book Depot, Study Fuel Cafe) for judge demonstrations.

### 4. 🛡️ Daily Safe Spend Allowance & Health Score
- Rather than a static monthly number, CampusPay computes a real-time **Daily Safe Allowance** (`Remaining Budget / Days Left in Month`).
- **Student Financial Health Score (0–100)**: Holistic metric factoring burn velocity, budget compliance, and savings consistency.

### 5. 🎯 Gamified Savings Goals
- Set milestones for student dreams: Semester Fest trip, Laptop upgrade, Course certifications.
- Visual progress bars, milestone alerts, and a **confetti burst celebration** (`canvas-confetti`) when a goal reaches 100%.

### 6. 📊 Visual Analytics & Quick Presets
- **Recharts** interactive donut chart for category distribution.
- 7-day spending velocity bar chart.
- **One-Click Student Presets**: Campus Canteen (₹80), Metro Pass (₹50), Photocopying (₹30), Chai & Snacks (₹40).

### 7. 🔒 Privacy-First & 100% Offline Capable
- Zero mandatory sign-ins or cloud tracking.
- All data is securely persisted in browser `localStorage`.
- One-click **CSV export** for spreadsheet analysis + JSON backup/restore.

---

## 🛠️ Technology Stack

- **Frontend Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with full Dark Mode support
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **QR Generation**: [qrcode.react](https://github.com/zpao/qrcode.react)
- **Delight & Animations**: [canvas-confetti](https://www.kirilv.com/canvas-confetti/)

---

## 🏃 Quick Start (Run Locally)

### Prerequisites
- Node.js (v18 or higher)
- npm or pnpm

### Installation

```bash
# 1. Clone or navigate to the repository
cd "Smart Expense Tracker for Students"

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

Open your browser and visit: `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

---

## 🎤 Hackathon 3-Minute Presentation Pitch Script

> **Judge Hook (30s)**:  
> *"Judges, how many of you remember being in college, looking at your bank account on the 20th of the month, and wondering where all your money went? Traditional finance apps are built for salaried adults with 401(k)s. We built **CampusPay**—a finance copilot tailored specifically for student cash flow."*

> **Demo Flow (90s)**:  
> 1. **Dashboard**: Show the **Daily Safe Spend Allowance** (e.g. ₹240/day) and the **Campus AI Coach** giving tips on weekend burn rates.  
> 2. **AI Receipt Scanner**: Open Add Expense, click "Scan Receipt", pick the *Campus Canteen* sample slip, watch the scanning laser, and hit "Apply" to autofill in 1 second.  
> 3. **Bill Splitter + UPI QR**: Show the Roommate Pizza split, click **"UPI QR"** on an unpaid friend, and demonstrate the instant Google Pay / PhonePe QR code ready for scanning.  
> 4. **Savings Goals**: Click "Deposit ₹500" on the *Semester Trip Goal* and watch the confetti blast!

> **Closing (30s)**:  
> *"CampusPay is 100% privacy-friendly, works offline, and turns financial stress into financial confidence for every student."*

---

## 📄 License
MIT © 2026 CampusPay Team. Built for Student Financial Wellness.
