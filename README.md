# 🏰 Avajo.com - Premium Real Estate Platform

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)](https://firebase.google.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

Avajo.com is a state-of-the-art real estate platform designed for the Indian market, focusing on premium listings, immersive user experiences, and AI-driven insights. Built with a sleek, modern aesthetic using **Framer Motion** for fluid animations and **Firebase** for real-time data persistence.

---

## ✨ Key Features

### 💎 Premium Property Tiers
A unique multi-tier system for property presentation:
- **Gold Tier**: High-end luxury properties with immersive galleries.
- **Silver Tier**: Mid-range properties with comprehensive details.
- **Free Tier**: Accessible listings for everyone.

### 🤖 AI-Powered Insights
- **Price Estimator**: Real-time AI-driven property price estimation based on location, size, and market trends.
- **Dynamic Search**: High-performance search with advanced filtering options.

### 🗺️ Interactive Experience
- **Map-Based Search**: Integrated Google Maps for visual property discovery across India.
- **360° Tours**: Virtual walkthroughs (simulated) for premium listings.
- **Compare Tool**: Side-by-side property comparison to help users make informed decisions.

### 🔐 Secure Member Portal
- **Dashboard**: Personal area to manage favorite listings and submitted properties.
- **Role-Based Access**: Specialized views for buyers, sellers, and admins.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Framer Motion, Lucide Icons, Vanilla CSS |
| **Backend** | Node.js, Firebase Cloud Functions |
| **Database** | Firebase Firestore |
| **Auth** | Firebase Authentication |
| **Styling** | Custom Design System (Aura Design Ecosystem) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Firebase Account & Project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/PDA-DP-Shop/Avajo.com.git
   cd Avajo.com
   ```

2. **Setup Client**
   ```bash
   cd client
   npm install
   ```

3. **Setup Environment Variables**
   Create a `.env` file in `client/` and add your Firebase credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run Locally**
   ```bash
   npm run dev
   ```

---

## 📁 Project Structure

```text
├── client/                # React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # Auth & State management
│   │   ├── pages/         # Page components (Home, Listings, Tiers)
│   │   ├── assets/        # Static images & icons
│   │   └── firebase.js    # Firebase configuration
├── server/                # Node.js backend
└── firestore.rules        # Database security rules
```

---

## 🎨 Design Philosophy

Avajo follows the **Aura Design Language**, characterized by:
- **Glassmorphism**: Subtle translucent backgrounds with heavy blur.
- **Fluid Motion**: Spring-based animations for natural feeling interactions.
- **Contrast & Depth**: Using dark backgrounds with vibrant accent colors (`#FF6400`).
- **Typography**: Clean, bold headings paired with legible, airy body text.

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Developed with ❤️ by the **PDA-DP-Shop** Team.
