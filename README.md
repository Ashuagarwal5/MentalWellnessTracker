# MindFlow — Student Mental Wellness Tracker

MindFlow is a modern, scalable, production-ready full-stack digital mental wellness tracker designed to support students preparing for high-pressure academic examinations (such as NEET, JEE, CUET, CAT, GATE, UPSC, SSC, Boards, and other university entrance exams). MindFlow acts as a digital wellness companion, helping students log daily emotions, identify patterns, review focus balance, manage academic stress triggers, and receive personalized recommendations.

---

## 🚀 Key Features

1. **Smart Dashboard**: High-level telemetry of the student's status, showing today's mood, streaks, burnout warnings, stress levels, study-balance metrics, and quick reflection journals.
2. **Daily Mood Check-In**: An interactive logging system to track emotional state (Happy, Calm, Neutral, Sad, Anxious, Stressed, Burned Out), study load, sleep duration, hydration levels, and notes.
3. **Stress Trigger Tracking**: A custom checklist tracker identifying specific academic bottlenecks (Mock scores, backlogs, peer comparisons).
4. **Wellness Score Engine**: A dynamic scoring system (0-100) aggregating sleeping cycles, hydration levels, mood states, and productivity metrics.
5. **Burnout Detection**: A backend analytics engine calculating cumulative stress patterns to warn students about impending burnout (Low, Medium, High risk) and suggest early breaks.
6. **Smart Recommendations**: Custom-tailored advice cards offering breathing instructions, focus tips, active recall schedules, or motivational quotes based on logged data.
7. **Interactive Analytics**: Graphical trends compiled via Recharts illustrating mood variations, sleep duration vs. productivity, and trigger frequency charts.
8. **Achievement Badges**: An engagement system unlocking rewards (3-Day streaks, Journal Master, Stress Awareness Champion) with animated alert notifications.
9. **Guided Breathing Space**: Active visual timers supporting both Box breathing and the 4-7-8 nervous system reset.
10. **Admin Dashboard**: Global statistics panel for administrators to moderate motivational content, manage wellness guides, and view warnings for high-risk students.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js (via Vite)
- **Styling**: Tailwind CSS (with custom glassmorphism)
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Forms**: React Hook Form
- **Icons**: React Icons (Fi, Fa)
- **HTTP client**: Axios

### Backend
- **Framework**: Node.js & Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Authentication**: JSON Web Token (JWT) with Secure HttpOnly Cookies
- **Security**: Helmet, CORS policies, Express Rate Limiter, Bcryptjs password hashing, Express Validator input sanitization.

---

## 📂 Project Structure

```text
MentalWellnessTracker2.0/
├── backend/
│   ├── config/              # MongoDB connection
│   ├── controllers/         # Business logic (auth, mood, journal, analytics, admin)
│   ├── middleware/          # JWT protection, role checks, error handlers, validator sanitizers
│   ├── models/              # Mongoose schemas (User, MoodEntry, Journal, Achievement, Quotes)
│   ├── routes/              # Express endpoint routing
│   ├── scripts/             # DB seeding scripts (default resources/quotes/admin user)
│   ├── utils/               # Achievement tracking rules
│   ├── .env.example         # Environment variables template
│   ├── package.json
│   └── server.js            # Entry server file
└── frontend/
    ├── src/
    │   ├── api/             # Axios instance configuration
    │   ├── components/      # Common components (ProtectedRoute, Navbar, Sidebar, modals)
    │   ├── context/         # AuthContext & AppContext global states
    │   ├── pages/           # Pages (Dashboard, MoodLog, Journal, Analytics, ResourceCenter, Achievements, Admin)
    │   ├── index.css        # Tailwind directives & glassmorphic properties
    │   ├── main.jsx         # React DOM wrapper
    │   └── App.jsx          # Route mapping and layouts
    ├── tailwind.config.js   # Custom indigo/purple theme specifications
    ├── vite.config.js       # Dev proxy redirect configurations
    └── package.json
```

---

## ⚙️ Local Setup Guide

### 1. Database Setup
Make sure you have **MongoDB** installed and running on your local machine (`mongodb://127.0.0.1:27017`) or have a **MongoDB Atlas** connection URI ready.

### 2. Configure Backend
1. Open the `/backend` folder:
   ```bash
   cd backend
   ```
2. Copy the `.env.example` file to `.env`:
   ```bash
   copy .env.example .env
   ```
3. Set your custom `MONGO_URI` (if using Atlas) and adjust the `JWT_SECRET`.
4. Install backend packages:
   ```bash
   npm install
   ```
5. Seed the database (Creates default articles, exercises, quotes, and a default admin user):
   ```bash
   npm run seed
   ```
   *Note: This creates an Admin User with:*
   - **Email**: `admin@wellness.com`
   - **Password**: `AdminPass123!`

6. Launch the backend server (starts on `http://localhost:5000`):
   ```bash
   npm run dev
   ```

### 3. Configure Frontend
1. Open the `/frontend` folder in a separate terminal:
   ```bash
   cd frontend
   ```
2. Install frontend packages:
   ```bash
   npm install
   ```
3. Launch the Vite development server (starts on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

Now open `http://localhost:5173` in your browser. You can register as a student, or log in with the admin credentials above to manage quotes and wellness articles.

---

## 🛡️ Production Deployment Configs

### Frontend (Vercel)
Vite works out of the box on Vercel. Create a `vercel.json` file in the frontend directory if proxying is required, or configure the production backend API URL in Axios (recommend setting an environment variable like `VITE_API_URL` and referencing it in `api.js` for production).

### Backend (Render / Railway)
1. Ensure your start command is mapped to `node server.js` (defined in `package.json`).
2. Add your environment variables (`MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`) inside the service settings.
3. Configure CORS origins in `server.js` to whitelist your production frontend domain.
