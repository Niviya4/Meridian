# 🌿 Bloom — Community Blog Platform

A beautiful, dark-themed community blog with 3D landing page, full authentication, and real-time post management.

## 🎨 Design
- **Palette**: Deep ink black + electric teal + gold + blush — dark, editorial, unique
- **3D Landing Page**: Three.js particle field, rotating geometric rings, interactive parallax
- **Typography**: Cormorant Garamond (serif) + Outfit (sans) — elegant pairing
- **Animations**: Scroll reveals, staggered fade-ups, micro-interactions throughout

## 📁 Structure
```
bloom/
├── server.js          ← Express backend (auth + posts API)
├── package.json
└── public/
    ├── index.html     ← 3D Landing page (Three.js)
    ├── login.html     ← Sign in page
    ├── signup.html    ← Multi-step registration
    └── dashboard.html ← Full blog reader/writer
```

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Open in browser
open http://localhost:3000
```

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/signup | ❌ | Create account |
| POST | /api/login | ❌ | Sign in, get JWT |
| GET | /api/me | ✅ | Get current user |
| GET | /api/posts | ✅ | List posts (filter by category/search) |
| GET | /api/posts/:id | ✅ | Get full post |
| POST | /api/posts | ✅ | Create post |
| POST | /api/posts/:id/like | ✅ | Like a post |
| DELETE | /api/posts/:id | ✅ | Delete own post |
| GET | /api/stats | ❌ | Community stats |

## 🔐 Auth Flow
- Passwords hashed with **bcryptjs** (salt rounds: 10)
- Sessions managed with **JWT** (7-day expiry)
- Token stored in **localStorage**, sent as `Authorization: Bearer <token>`

## 🏗 Production Upgrade Path
1. Replace in-memory `db` object with **MongoDB** or **PostgreSQL**
2. Add `.env` file with `JWT_SECRET` and DB connection string
3. Add rate limiting with `express-rate-limit`
4. Add email verification with **Nodemailer**
5. Deploy to **Railway**, **Render**, or **Fly.io**
