# SmartCard Benefits Guide: A Situation-Based Card Recommendation System

This is a complete full-stack web application built to help users manage multiple debit and credit cards, track benefits, and receive situational recommendations for maximum reward yield.
The SmartCard Benefits Guide simplifies complex card reward structures by providing data-driven, situation-based recommendations. Users can store multiple cards, analyze benefits, and instantly determine the best card to use based on transaction category and amount.

## Academic Reviewer Note
The application has been explicitly designed for clean architecture and easy academic testing. It uses `sqlite3` for the database to ensure zero-configuration deployment. 

## Technical Details
- **Frontend:** React.js (Vite), Tailwind CSS v4, Framer Motion, React Router.
- **Backend:** Node.js, Express.js.
- **Database:** SQLite (file-based).
- **Authentication:** JWT & bcrypt.

## Prerequisite
- You must have **Node.js** installed (v18 or higher recommended).

## General Setup

1. **Clone the repository** or extract the folder to your local machine.
2. Open two separate terminal windows. One for the `backend`, one for the `frontend`.

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Initialize dummy data:
   **Before starting the server, you can securely populate the SQLite database with dummy accounts and cards using the seed script:**
   ```bash
   node seed.js
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
   *(It will run on http://localhost:5000)*

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *(It will run on http://localhost:5173 by default)*

## Using the Dummy Data
If you successfully ran `node seed.js`, you can log in immediately testing the system using these pre-registered users:

**Account 1:**
- Email: `evaluator@college.edu`
- Password: `academic2026`

**Account 2:**
- Email: `john@example.com`
- Password: `password123`

These accounts come pre-populated with several specific premium cards and active benefits. You can navigate to **"Get Recommendation"** and test queries like:
- **Category:** Dining, **Amount:** 100
- **Category:** Travel, **Amount:** 500

Enjoy using the SmartCard Recommendations guide!
