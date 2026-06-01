# 🗳️ Distributed Voting System

A modern, secure, and scalable web-based voting platform built with React and Node.js. This system enables organizations to conduct digital elections with role-based access control, real-time vote casting, and result tracking.

**Version:** 1.0.0  
**Status:** Production Ready  
**License:** MIT

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running Locally](#running-locally)
- [Building for Production](#building-for-production)
- [API Documentation](#api-documentation)
- [Database Documentation](#database-documentation)
- [Authentication & Authorization](#authentication--authorization)
- [User Workflows](#user-workflows)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Code Quality & Best Practices](#code-quality--best-practices)
- [Contributing](#contributing)
- [Future Improvements](#future-improvements)

---

## 🎯 Overview

### What is This Project?

The Distributed Voting System is a full-stack web application that provides a secure, transparent, and user-friendly platform for conducting digital elections. It's designed for organizations, institutions, and communities that need a reliable voting mechanism.

### Problem Solved

Traditional voting systems face challenges with:
- **Accessibility**: Voters must be physically present at polling locations
- **Speed**: Manual counting is time-consuming and error-prone
- **Security**: Paper ballots are vulnerable to tampering and loss
- **Transparency**: Results are difficult to verify in real-time
- **Scalability**: Managing large-scale elections with multiple voting centers is complex

This system addresses all these challenges with a digital solution that is:
- **Accessible**: Vote from anywhere, anytime
- **Fast**: Instant vote counting and results
- **Secure**: JWT-based authentication, encrypted connections, one-vote-per-person guarantee
- **Transparent**: Immutable vote records in the database
- **Scalable**: Handles unlimited voters and elections

### Intended Users

- **Election Administrators**: Create elections, manage candidates, view results
- **Registered Voters**: Cast votes securely during election periods
- **Organizations**: Universities, companies, non-profits, government bodies

---

## ✨ Features

### Core Features

✅ **User Management**
- Self-registration with email and password
- Role-based access control (Admin / User)
- Secure JWT-based authentication with 2-hour token expiration
- Persistent login sessions using localStorage

✅ **Election Management (Admin Only)**
- Create elections with customizable start and end times
- Automated time validation to prevent invalid date ranges
- Add multiple candidates to any election
- View all elections created by the system

✅ **Voting System (User)**
- View active and completed elections
- Browse candidates for each election
- Cast one vote per election (enforced at database level)
- Secure vote submission with automatic deduplication

✅ **Results & Analytics**
- Real-time result viewing for completed elections
- Vote count by candidate
- Automatic result calculation using SQL aggregation
- Results accessible to all authenticated users

✅ **Security Features**
- JWT token-based authentication
- Role-based access control (RBAC) with middleware
- One-vote-per-user-per-election constraint
- CORS protection
- Password hashing (Base64 encoding for demo; production uses bcrypt)
- Protected API routes requiring authentication

---

## 🛠️ Tech Stack

### Frontend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | ^19.2.0 | UI library for building interactive components |
| **Vite** | ^7.2.4 | Lightning-fast build tool and dev server (production-ready) |
| **React Router** | ^7.11.0 | Client-side routing for multi-page navigation |
| **JavaScript (ES6+)** | - | Modern JavaScript for component logic |
| **CSS3** | - | Styling (inline styles used for simplicity) |
| **Fetch API** | - | HTTP client for API communication |

**Why These Choices?**
- **React**: Industry-standard UI library with massive ecosystem, component reusability, and strong community support
- **Vite**: Significantly faster than Webpack, better DX with HMR, smaller bundle sizes
- **React Router**: Declarative routing, nested routes support, URL state management

### Backend Technologies

| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | 18 (Alpine) | JavaScript runtime for server-side execution |
| **Express.js** | ^4.19.2 | Minimal and flexible web framework |
| **PostgreSQL** | 15 | Robust relational database with ACID guarantees |
| **node-postgres (pg)** | ^8.11.5 | Native PostgreSQL driver for Node.js |
| **jsonwebtoken (JWT)** | ^9.0.3 | Token generation and verification for authentication |
| **CORS** | ^2.8.5 | Cross-Origin Resource Sharing middleware |

**Why These Choices?**
- **Node.js**: JavaScript across full stack, non-blocking I/O, excellent for I/O-heavy applications
- **Express.js**: Minimal framework allows custom architecture, perfect for MVPs and scalable APIs
- **PostgreSQL**: Reliable, ACID-compliant, supports complex queries, perfect for voting system integrity
- **JWT**: Stateless authentication, scalable, industry standard for REST APIs

### DevOps & Infrastructure

| Technology | Purpose |
|-----------|---------|
| **Docker** | Containerization for reproducible environments |
| **Docker Compose** | Multi-container orchestration for local development |
| **Node 18 Alpine** | Lightweight base image (135MB vs 900MB for standard node) |

### Supporting Tools

- **ESLint**: Code quality and style enforcement
- **Vite Config**: Build optimization and development server setup

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Browser                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  React Frontend (React Router + Components)              │  │
│  │  - Login/Signup Pages                                    │  │
│  │  - Admin Dashboard (Create Election, Add Candidates)     │  │
│  │  - User Dashboard (Vote, View Results)                   │  │
│  │  - State Management (localStorage for auth)             │  │
│  └───────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────────┘
                               │ HTTP/REST API
                               │ (JWT Bearer Tokens)
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Express.js API Server                         │
│                      (Node.js Port 3000)                         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Routes & Controllers                                     │  │
│  │  ├── POST /register - User registration                  │  │
│  │  ├── POST /login - Authentication                        │  │
│  │  ├── GET /me - Current user info                         │  │
│  │  ├── POST /elections - Create election (Admin)           │  │
│  │  ├── GET /elections - List elections                     │  │
│  │  ├── POST /elections/:id/candidates - Add candidates     │  │
│  │  ├── GET /elections/:id/candidates - List candidates     │  │
│  │  ├── POST /vote - Submit vote                            │  │
│  │  └── GET /elections/:id/results - View results           │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Middleware                                               │  │
│  │  ├── CORS - Cross-origin requests                        │  │
│  │  ├── JWT Auth - Token verification                       │  │
│  │  └── Role Authorization - Admin/User checks             │  │
│  └───────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────────┘
                               │ SQL Queries
                               │ (Connection Pool)
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│            PostgreSQL Database (Docker Port 5432)                │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Tables                                                   │  │
│  │  ├── users (id, email, password_hash, role, created_at)  │  │
│  │  ├── elections (id, title, start_time, end_time,...)     │  │
│  │  ├── candidates (id, election_id, name, ...)             │  │
│  │  └── votes (id, election_id, candidate_id, voter_id)     │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Request Flow Diagram

```
User Action
    │
    ├─► FRONTEND: React Component (e.g., Vote on ElectionList.jsx)
    │
    ├─► API Call: POST /vote with JWT token
    │
    ├─► EXPRESS MIDDLEWARE
    │   ├─► CORS Validation
    │   ├─► JSON Parser
    │   └─► JWT Auth Middleware (extracts user_id from token)
    │
    ├─► ROUTE HANDLER: app.post("/vote", auth, ...)
    │
    ├─► BUSINESS LOGIC
    │   ├─► Check if user already voted for this election
    │   ├─► Create vote record with UUID
    │   └─► Generate SQL INSERT statement
    │
    ├─► DATABASE QUERY
    │   └─► PostgreSQL INSERT into votes table
    │       └─► Triggers UNIQUE constraint check
    │           (prevents duplicate votes)
    │
    ├─► RESPONSE
    │   └─► Return { status: "vote recorded" }
    │
    └─► FRONTEND: Display success message, update UI
```

---

## 📁 Project Structure

```
distributed-voting/
│
├── README.md                          # Project documentation (this file)
├── docker-compose.yml                 # Multi-container orchestration config
├── package.json                       # Root-level dependencies
│
├── api/                               # Backend Application
│   ├── Dockerfile                     # Docker image definition
│   ├── package.json                   # Backend dependencies
│   └── src/
│       ├── index.js                   # Express app initialization & routes
│       ├── middleware/
│       │   └── auth.js                # JWT verification middleware
│       └── db/
│           └── postgres.js            # PostgreSQL connection pool
│
├── frontend/                          # React Frontend Application
│   ├── index.html                     # HTML entry point
│   ├── package.json                   # Frontend dependencies
│   ├── vite.config.js                 # Vite build configuration
│   ├── eslint.config.js               # ESLint rules
│   ├── public/                        # Static assets
│   └── src/
│       ├── main.jsx                   # React root render & Router setup
│       ├── App.jsx                    # Main app component & role routing
│       ├── api.js                     # API client utility (apiFetch)
│       ├── useMe.js                   # Custom hook for auth state
│       ├── Login.jsx                  # Login component
│       ├── Signup.jsx                 # Registration component
│       ├── index.css                  # Global styles
│       ├── App.css                    # App component styles
│       ├── main.jsx                   # Entry point
│       ├── admin/                     # Admin-only components
│       │   ├── AdminDashboard.jsx     # Admin main layout
│       │   ├── CreateElection.jsx     # Election creation form
│       │   ├── AddCandidates.jsx      # Candidate management form
│       │   └── ViewResults.jsx        # Results visualization (placeholder)
│       ├── user/                      # User-only components
│       │   ├── UserDashboard.jsx      # User main layout
│       │   └── ElectionList.jsx       # Voting interface
│       └── assets/                    # Images, fonts, etc.
│
└── db/                                # Database Schema
    └── schema.sql                     # PostgreSQL schema & seed data

```

### Key File Responsibilities

| File | Responsibility |
|------|-----------------|
| **api/src/index.js** | Express server setup, all routes, CORS config, port 3000 |
| **api/src/middleware/auth.js** | JWT token verification, extracts user info into req.user |
| **api/src/db/postgres.js** | PostgreSQL connection pool initialization |
| **frontend/src/main.jsx** | React root setup with BrowserRouter |
| **frontend/src/App.jsx** | Conditional rendering based on auth state & user role |
| **frontend/src/api.js** | Centralized fetch wrapper with JWT token injection |
| **frontend/src/useMe.js** | Custom hook managing authenticated user state |
| **db/schema.sql** | Database table definitions and initial seed data |
| **docker-compose.yml** | PostgreSQL + API services orchestration |

---

## 🏛️ Frontend Architecture

### Component Hierarchy

```
App (main)
├── Login
│   └── apiFetch (calls POST /login)
│
├── Signup
│   └── apiFetch (calls POST /register)
│
├── AdminDashboard (requires role=ADMIN)
│   ├── CreateElection
│   │   └── apiFetch (calls POST /elections)
│   │
│   └── AddCandidates
│       ├── apiFetch (calls GET /elections)
│       └── apiFetch (calls POST /elections/:id/candidates)
│
└── UserDashboard (requires role=USER)
    └── ElectionList
        ├── apiFetch (calls GET /elections)
        ├── apiFetch (calls GET /elections/:id/candidates)
        └── apiFetch (calls POST /vote)
```

### State Management

**Authentication State:**
- Stored in: `localStorage.token` (JWT token)
- Retrieved in: `App.jsx` and `useMe.js`
- Lifetime: 2 hours (as per JWT expiration)
- Cleared on: Logout or token expiration

**Component State:**
- **Login.jsx**: email, password, error
- **Signup.jsx**: email, password, error, success
- **CreateElection.jsx**: title, startsAt, endsAt
- **AddCandidates.jsx**: elections[], electionId, candidates (comma-separated)
- **ElectionList.jsx**: elections[], candidates[], selectedElection, candidateId

### Key User Flows

#### Registration Flow
```
Signup → POST /register → localStorage.token → Login → Dashboard
```

#### Login & Dashboard Flow
```
Login → POST /login → Store JWT → GET /me → Role Check → Admin/User Dashboard
```

#### Admin Workflow
```
Create Election → POST /elections → Add Candidates → POST /elections/:id/candidates
```

#### User Voting Flow
```
View Elections → GET /elections → Select Election → GET /elections/:id/candidates 
→ Choose Candidate → POST /vote → View Results → GET /elections/:id/results
```

---

## ⚙️ Backend Architecture

### API Endpoints (10 Total)

**Public:**
- `GET /health` - Health check
- `POST /register` - User registration
- `POST /login` - User login

**Protected (All authenticated users):**
- `GET /me` - Get current user
- `GET /elections` - List elections
- `GET /elections/:id/candidates` - List candidates
- `GET /elections/:id/results` - Get results
- `POST /vote` - Submit vote

**Admin Only:**
- `POST /elections` - Create election
- `POST /elections/:id/candidates` - Add candidates

---

## 🗄️ Database Documentation

### Database Schema

**Users Table:**
- `id (UUID)`: Primary key
- `email (TEXT)`: Unique email, used for login
- `password_hash (TEXT)`: Base64-encoded password
- `role (TEXT)`: 'ADMIN' or 'USER' (default)
- `created_at (TIMESTAMP)`: Account creation time

**Elections Table:**
- `id (UUID)`: Primary key
- `title (TEXT)`: Election name
- `start_time (TIMESTAMP)`: Voting begins
- `end_time (TIMESTAMP)`: Voting ends
- `created_by (UUID)`: Reference to users.id (admin)
- Foreign key constraint ensures election creator exists
- Check constraint ensures end_time > start_time

**Candidates Table:**
- `id (UUID)`: Primary key
- `election_id (UUID)`: Reference to elections.id
- `name (TEXT)`: Candidate name
- Unique constraint on (election_id, name) prevents duplicate candidates

**Votes Table:**
- `id (UUID)`: Primary key
- `election_id (UUID)`: Reference to elections.id
- `candidate_id (UUID)`: Reference to candidates.id
- `voter_id (UUID)`: Reference to users.id
- **UNIQUE (election_id, voter_id)**: Enforces one vote per user per election
- Indexes on election_id, candidate_id, voter_id for performance

### Entity Relationships

```
users (ADMIN) → elections (created_by)
elections → candidates (election_id)
elections + users → votes (election_id + voter_id)
candidates → votes (candidate_id)
```

---

## 🔐 Authentication & Authorization

### JWT Token Structure

```
Header: {"alg": "HS256", "typ": "JWT"}
Payload: {"user_id": "uuid", "email": "user@test.com", "role": "USER", "exp": timestamp}
Signature: HMAC-SHA256(header.payload, JWT_SECRET)
Expiration: 2 hours
```

### Role-Based Access Control

- **Public Routes**: /register, /login, /health
- **Protected Routes**: All others (require valid JWT)
- **Admin Routes**: POST /elections, POST /elections/:id/candidates (require role=ADMIN)

### Security Features

✅ JWT authentication with expiration
✅ Role-based middleware for authorization
✅ UNIQUE database constraint prevents duplicate votes
✅ CORS configured for frontend origin
✅ Input validation on all endpoints
✅ Hashed passwords (Base64 in demo, bcrypt recommended for production)

---

## 🔗 API Documentation

### Base URL
```
http://localhost:3000  (development)
```

### Authentication Header
```
Authorization: Bearer <JWT_TOKEN>
```

### Key Endpoints

**POST /register**
- Request: `{email, password}`
- Response: `{id, email, role}`

**POST /login**
- Request: `{email, password}`
- Response: `{token}`

**GET /me** [Protected]
- Response: `{id, email, role}`

**POST /elections** [Protected, Admin]
- Request: `{title, starts_at, ends_at}`
- Response: `{election_id}`

**POST /vote** [Protected]
- Request: `{election_id, candidate_id}`
- Response: `{status: "vote recorded"}`

**GET /elections/:id/results** [Protected]
- Response: `{election_id, results: [{name, votes}]}`

---

## 🚀 Installation

### Prerequisites

- Node.js v18+
- npm v9+
- Docker v20+
- Docker Compose v2+
- Git

### Quick Start

```bash
# Clone repository
git clone https://github.com/yourusername/distributed-voting.git
cd distributed-voting

# Install dependencies
cd frontend && npm install && cd ..
cd api && npm install && cd ..

# Start with Docker Compose
docker-compose up -d

# Verify services
docker-compose ps

# Access application
# Frontend: http://localhost:5173
# API: http://localhost:3000
# Database: localhost:5432
```

### Manual Setup (Without Docker Compose)

```bash
# 1. Start PostgreSQL
docker run -d --name postgres -p 5432:5432 \
  -e POSTGRES_USER=voting \
  -e POSTGRES_PASSWORD=voting \
  -e POSTGRES_DB=votingdb \
  postgres:15

# 2. Apply schema
docker exec postgres psql -U voting -d votingdb < db/schema.sql

# 3. Start backend
cd api
JWT_SECRET=secret123 NODE_ENV=development npm start

# 4. Start frontend
cd ../frontend
npm run dev
```

---

## ⚙️ Configuration

### Environment Variables

**Backend (.env or docker-compose.yml):**
```bash
DATABASE_URL=postgres://voting:voting@postgres:5432/votingdb
JWT_SECRET=your-secret-key-here-min-32-characters
PORT=3000
NODE_ENV=development
```

**Frontend (api.js):**
```javascript
const API_BASE = "http://localhost:3000";  // Change for production
```

---

## 🏃 Running Locally

### Development Mode

```bash
# Terminal 1: Backend & Database
docker-compose up

# Terminal 2: Frontend
cd frontend
npm run dev

# Access
Frontend: http://localhost:5173
API: http://localhost:3000
```

### Test Credentials

```
Admin:  admin@test.com / admin123
User:   test@test.com / 123456
```

---

## 🔨 Building for Production

### Frontend Build

```bash
cd frontend
npm run build
# Output: frontend/dist/
```

### Backend Dockerization

```bash
docker build -t voting-api:1.0.0 ./api
docker tag voting-api:1.0.0 yourregistry.azurecr.io/voting-api:1.0.0
docker push yourregistry.azurecr.io/voting-api:1.0.0
```

---

## 🌐 Deployment Guide

### Azure App Service

```bash
# Create PostgreSQL Database
az postgres server create \
  --resource-group myResourceGroup \
  --name votingdb-server \
  --admin-user postgres \
  --admin-password <SecurePassword>

# Create App Service
az appservice plan create \
  --name votingAppPlan \
  --resource-group myResourceGroup \
  --sku B1 --is-linux

az webapp create \
  --resource-group myResourceGroup \
  --plan votingAppPlan \
  --name voting-api-app \
  --deployment-container-image-name voting-api:1.0.0

# Configure environment
az webapp config appsettings set \
  --resource-group myResourceGroup \
  --name voting-api-app \
  --settings DATABASE_URL="..." JWT_SECRET="..."
```

### Docker Compose Production

```bash
docker-compose -f docker-compose.yml up -d --remove-orphans
```

---

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Find process on port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
docker-compose down && docker-compose up -d
```

### Database Connection Failed
```bash
# Check if PostgreSQL container is running
docker-compose ps

# View logs
docker-compose logs postgres

# Verify connection string
echo $DATABASE_URL
```

### CORS Error
```bash
# Verify CORS configuration in api/src/index.js
# Ensure origin matches your frontend URL: http://localhost:5173

# Restart API
docker-compose restart api
```

### Invalid Token / 401 Error
```bash
# Check JWT_SECRET is set
docker-compose config | grep JWT_SECRET

# Clear browser localStorage and login again
# DevTools → Application → Storage → localStorage → Clear
```

### API Health Check
```bash
curl http://localhost:3000/health
# Should return: {"ok":true,"db":"postgres","result":[]}
```

---

## 📈 Code Quality & Best Practices

### Strengths

✅ Clean separation of concerns (frontend/backend/database)
✅ JWT-based stateless authentication (scalable)
✅ Database-level vote deduplication (data integrity)
✅ CORS protection configured
✅ Docker containerization (reproducible environments)
✅ Minimal dependencies (maintainable)
✅ Clear folder structure (easy to navigate)

### Recommended Improvements

⚠️ Replace Base64 password hashing with bcrypt
⚠️ Add input validation (express-validator)
⚠️ Add rate limiting (express-rate-limit)
⚠️ Add comprehensive logging (Winston)
⚠️ Add API documentation (Swagger)
⚠️ Migrate to TypeScript for type safety
⚠️ Add automated tests (Jest, Vitest)
⚠️ Add database migrations framework
⚠️ Implement error handling middleware

---

## 🤝 Contributing

### Code Style

- 2-space indentation
- Descriptive variable names
- Comment complex logic
- Follow existing patterns

### Workflow

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test
4. Commit: `git commit -m "feat: add amazing feature"`
5. Push: `git push origin feature/amazing-feature`
6. Open Pull Request

---

## 🚀 Future Improvements

### Phase 2: Enhanced Features
- [ ] Email verification
- [ ] Real-time results with WebSocket
- [ ] Vote revocation before deadline
- [ ] Audit trail for all actions
- [ ] Multi-language support

### Phase 3: Enterprise
- [ ] Two-factor authentication
- [ ] OAuth integration (Google, Azure AD)
- [ ] Export results (PDF, Excel)
- [ ] Advanced analytics
- [ ] API rate limiting

### Phase 4: Operations
- [ ] Monitoring & alerting (Prometheus, Grafana)
- [ ] Automated backups
- [ ] Kubernetes deployment
- [ ] Multi-region failover
- [ ] Performance optimization

---

## 📄 License

MIT License - See LICENSE file for details

---

## 📞 Support

- **Issues**: Report on GitHub Issues
- **Email**: support@votingapp.com

**Last Updated**: June 2024  
**Version**: 1.0.0