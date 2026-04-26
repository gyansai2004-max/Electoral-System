# Online Voting System

A secure, transparent, and accessible online voting platform built with React, TypeScript, Node.js, Express, and MongoDB.

## 🎯 Overview

This is a comprehensive government online voting system for India that implements role-based access control for voters, Block Level Officers (BLO), and administrators. The system uses MongoDB for persistent data storage and a REST API backend for all operations.

## 🚀 Quick Start

### Setup & Installation

**See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed setup instructions.**

Quick steps:
```bash
# Backend setup
cd backend
npm install
npm start  # Runs on port 5000

# Frontend setup (in new terminal)
npm install
npm run dev  # Runs on port 5173
```

## 📋 Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Accessible UI components
- **React Router v6** - Client-side routing
- **React Query** - Server state management
- **React Hook Form + Zod** - Form validation

### Backend
- **Node.js** with Express.js
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ORM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin support

## 🏗️ Architecture

### Database-First Design
- **MongoDB** is the single source of truth
- All data persists in the database
- No in-memory mock data
- Role-based access control enforced at API level

### API-Driven Frontend
- All data flows through REST API
- Frontend apiClient utility handles all requests
- Token-based JWT authentication
- Automatic token refresh on 401 errors

### Three User Roles

| Role | Permissions | Actions |
|------|------------|---------|
| **Voter** | View elections & candidates in their constituency | Register, Cast vote, View confirmation |
| **BLO** | Manage voters in assigned constituency | Verify voters, View constituency stats |
| **Admin** | Full system access | Create elections, Manage BLOs, View all statistics |

## 📊 Database Models

- **User**: Voter, BLO, Admin accounts with hashed passwords
- **Election**: Election setup with constituencies and timeline
- **Candidate**: Candidates for each election and constituency
- **Vote**: Encrypted votes with duplicate prevention (compound index)
- **VoterRegistration**: Pending/approved/rejected voter applications
- **AuditLog**: Complete audit trail of system actions
- **ConstituencyStats**: Real-time voting statistics

## 🔐 Security Features

- ✅ **AES/Base64 Vote Encryption** - Votes encrypted before storage
- ✅ **Password Hashing** - bcryptjs with 10+ salt rounds
- ✅ **JWT Authentication** - 7-day token expiration
- ✅ **Role-Based Access Control** - Enforced at API level
- ✅ **Duplicate Vote Prevention** - Compound index on (voterId, electionId)
- ✅ **Audit Logging** - Every action logged with timestamp
- ✅ **CORS Protection** - Origin-restricted API access

## 🎭 Use Cases

### Voter Journey
1. Register with email and constituency
2. Wait for BLO verification (approval via document upload)
3. Login during election period
4. View candidates and cast encrypted vote
5. Receive confirmation with vote hash

### BLO Operations
1. View all voters in their constituency
2. Review pending voter registrations
3. Approve/reject registrations with document verification
4. View constituency-level voting statistics
5. Monitor voter turnout in real-time

### Admin Dashboard
1. Create elections with multiple constituencies
2. Add candidates and manage election timeline
3. Create and manage BLO accounts
4. View nation-wide statistics and results
5. Access complete audit logs for compliance
6. Monitor system health and performance

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/login              - Login with credentials
POST   /api/auth/register           - Register as voter
GET    /api/auth/me                 - Get current user [Protected]
```

### Elections
```
GET    /api/elections               - List all elections
GET    /api/elections/active/:constituency  - Get active election
POST   /api/elections               - Create election [Admin]
```

### Voting
```
POST   /api/votes/cast              - Cast vote [Voter]
GET    /api/votes/stats/admin       - Admin statistics [Admin]
GET    /api/votes/stats/blo         - BLO statistics [BLO]
```

### Voter Management
```
GET    /api/voters/constituency     - List voters [BLO]
GET    /api/voters/registrations/pending - Pending registrations [BLO]
PATCH  /api/voters/registrations/:id/approve - Approve voter [BLO]
```

### Admin
```
GET    /api/admin/users             - All users [Admin]
POST   /api/admin/blos              - Create BLO [Admin]
GET    /api/admin/stats/constituencies - Statistics [Admin]
GET    /api/admin/audit-logs        - Audit logs [Admin]
```

## 🧪 Demo Credentials

After MongoDB setup, use these credentials:

```
Voter:
  Email: rajesh@example.com
  Password: voter123

BLO:
  Email: anil.blo@gov.in
  Password: blo123

Admin:
  Email: admin@eci.gov.in
  Password: admin123
```

## 📖 Documentation

- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Complete setup guide, MongoDB configuration, troubleshooting
- **[API Documentation](./backend/README.md)** - Detailed API reference
- **[Frontend Architecture](./src/README.md)** - Frontend component structure

## 🔧 Development

### Frontend Development
```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run lint       # Run ESLint
npm run test       # Run tests
```

### Backend Development
```bash
cd backend
npm run dev        # Start with nodemon
npm start          # Start server
npm test           # Run tests
```

### Environment Variables

**Frontend (.env.local)**
```
VITE_API_URL=http://localhost:5000/api
```

**Backend (.env)**
```
MONGODB_URI=mongodb://localhost:27017/online-voting-system
PORT=5000
JWT_SECRET=your_random_secret_key
NODE_ENV=development
```

## 🚀 Deployment

### Prerequisites
- Node.js 16+
- MongoDB Atlas account or self-hosted MongoDB
- Nginx, Apache, or similar reverse proxy

### Deployment Steps
1. Build frontend: `npm run build`
2. Set production environment variables
3. Deploy backend to server (PM2, Docker, etc.)
4. Deploy frontend to CDN or web server
5. Configure HTTPS/SSL
6. Update CORS origins

See [DATABASE_SETUP.md - Production Deployment](./DATABASE_SETUP.md#production-deployment) for details.

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running locally or Atlas credentials are correct
- Check MONGODB_URI in backend/.env

### API Request Failed (CORS Error)
- Verify backend is running on port 5000
- Check VITE_API_URL in frontend/.env.local
- Look at browser console for specific errors

### Clear Cache & Restart
```bash
# Frontend
rm -rf node_modules
npm install
npm run dev

# Backend
cd backend
rm -rf node_modules
npm install
npm start
```

## 📅 Project Roadmap

- ✅ MongoDB database integration
- ✅ Backend API with role-based access
- ✅ Frontend API client
- ✅ Authentication with JWT
- ⚠️ In Progress: Remove all mock data
- 🔲 Vote encryption (AES-256)
- 🔲 Email notifications
- 🔲 SMS OTP verification
- 🔲 Advanced analytics dashboard
- 🔲 Blockchain vote verification (optional)
- 🔲 Mobile app

## 📝 License

This project is licensed under the ISC License.

## 👥 Contributing

Contributions are welcome! Please follow the existing code style and submit pull requests for review.

---

**Last Updated**: March 23, 2026
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
