# Google OAuth and Rate Limiting

An **Express** backend demonstrating **Google OAuth 2.0** authentication with **Passport**, session management, security headers with **Helmet**, rate limiting, external API integration with **Axios**, and centralized error handling.

## Features
- Google OAuth 2.0 login flow via `passport-google-oauth20`
- Session handling with `express-session`
- HTTP security headers with `helmet`
- Request rate limiting middleware (`express-rate-limit`)
- Centralized error-handling middleware
- Static frontend served from `public/`

## Tech Stack
- Node.js
- Express
- Passport & Google OAuth 2.0
- Helmet & `express-rate-limit`
- Axios & dotenv

## Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:

```env
PORT=3000
SESSION_SECRET=your_session_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## Getting Started

```bash
npm install
npm start
```

For development with auto-reload:

```bash
npm run dev
```
