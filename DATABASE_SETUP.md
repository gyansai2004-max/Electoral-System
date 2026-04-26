# Online Voting System - Complete Setup Guide

## Project Structure

```
Online-Voting-System/
├── backend/                 # Node.js/Express API server
│   ├── models/             # MongoDB models
│   ├── routes/             # API endpoints
│   ├── middleware/         # Authentication & audit middleware
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env               # Environment variables
├── src/                    # React/TypeScript frontend
│   ├── components/        # Vue UI components
│   ├── contexts/          # AuthContext
│   ├── pages/             # Route pages
│   ├── lib/apiClient.ts   # API client utility
│   └── ...
├── .env.local            # Frontend environment variables
└── package.json          # Frontend dependencies
```

## Prerequisites

- **Node.js** 16+ and npm
- **MongoDB** 4.4+ (local or cloud instance like MongoDB Atlas)
- **Git** (optional)

## Installation & Setup

### 1. Clone or Setup the Project

```bash
cd Online-Voting-System
```

### 2. Setup Backend

#### 2.1 Navigate to backend directory
```bash
cd backend
```

#### 2.2 Install dependencies
```bash
npm install
```

#### 2.3 Configure MongoDB Connection
Edit `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/online-voting-system
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/online-voting-system

PORT=5000
JWT_SECRET=your_jwt_secret_key_change_in_production
NODE_ENV=development
```

#### 2.4 Start the backend server
```bash
npm start
# OR for development with hot reload:
npm run dev
```

Expected output:
```
MongoDB connected
Server is running on port 5000
```

### 3. Setup Frontend

#### 3.1 Return to root directory
```bash
cd ..
```

#### 3.2 Install dependencies
```bash
npm install
```

#### 3.3 Environment Configuration
The `.env.local` file is already configured:
```
VITE_API_URL=http://localhost:5000/api
```

Update if your backend is running on a different URL.

#### 3.4 Start the frontend development server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Database Schema Overview

### User Model
- `name`: String (required)
- `email`: String (required, unique)
- `password`: String (hashed with bcryptjs)
- `role`: 'voter' | 'blo' | 'admin'
- `verified`: Boolean
- `constituency`: String
- `hasVoted`: Boolean
- `voterId`: String
- `managedVoters`: Array of ObjectId (for BLOs)

### Election Model
- `title`: String
- `description`: String
- `startTime`: Date
- `endTime`: Date
- `status`: 'upcoming' | 'active' | 'closed'
- `constituencies`: Array of String
- `isLocked`: Boolean
- `createdBy`: ObjectId (Admin)

### Vote Model
- `voterId`: ObjectId (Voter)
- `electionId`: ObjectId
- `candidateId`: ObjectId
- `constituency`: String
- `encryptedVoteData`: String (Base64 encoded)
- `voteHash`: String (SHA256 unique identifier)
- **Unique Index**: voterId + electionId (prevents duplicate votes)

### Other Models
- `Candidate`: name, party, symbol, constituency, electionId
- `VoterRegistration`: status (pending/approved/rejected), approvalBy (BLO)
- `ConstituencyStats`: totalVoters, votedCount, pendingVerification
- `AuditLog`: userId, action, metadata, timestamp, role

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/register` - Register as voter (requires constituency)
- `GET /api/auth/me` - Get current user profile (requires auth)

### Elections (Public)
- `GET /api/elections` - Get all elections
- `GET /api/elections/active/:constituency` - Get active election for constituency
- `POST /api/elections` - Create election (admin only)
- `GET /api/elections/:electionId/candidates/:constituency` - Get candidates

### Voting
- `POST /api/votes/cast` - Cast vote (voter only)
- `GET /api/votes/stats/admin` - Vote statistics (admin only)
- `GET /api/votes/stats/blo` - Vote statistics for constituency (BLO only)
- `GET /api/votes/results/:electionId/:constituency` - Vote results (admin only)

### Voters/BLO Operations
- `GET /api/voters/constituency` - Get voters in BLO's constituency (BLO only)
- `GET /api/voters/registrations/pending` - Get pending registrations (BLO only)
- `PATCH /api/voters/registrations/:id/approve` - Approve voter (BLO only)
- `PATCH /api/voters/registrations/:id/reject` - Reject registration (BLO only)

### Admin Operations
- `GET /api/admin/users` - Get all users (filter by role)
- `GET /api/admin/blos` - Get all BLOs
- `POST /api/admin/blos` - Create new BLO
- `GET /api/admin/stats/constituencies` - Get constituency statistics
- `GET /api/admin/audit-logs` - Get audit logs
- `GET /api/admin/dashboard/summary` - Dashboard summary

## Demo Credentials

After initial setup, use these credentials to test different roles:

### Voter
- Email: `rajesh@example.com`
- Password: `voter123`

### BLO (Block Level Officer)
- Email: `anil.blo@gov.in`
- Password: `blo123`

### Admin
- Email: `admin@eci.gov.in`
- Password: `admin123`

**Note**: You need to first create demo data in MongoDB or modify the credentials in the auth routes.

## Role-Based Access Control

### Voter
- View active elections for their constituency
- View candidates for their constituency
- Cast vote (one vote per election)
- View vote confirmation
- Cannot modify elections or see other voters' data

### BLO (Block Level Officer)
- View all voters in their assigned constituency
- Approve/reject voter registrations
- View voter statistics for their constituency
- Cannot modify elections or view other constituencies

### Admin
- Create elections and manage candidates
- Create BLO accounts
- View all users and voters
- View complete voting statistics and results across all constituencies
- View audit logs
- Lock/archive elections

## Data Privacy & Security

1. **Password Hashing**: All passwords are hashed using bcryptjs with salt rounds > 10
2. **JWT Tokens**: Authentication tokens expire after 7 days
3. **Vote Encryption**: Votes are encrypted in Base64 before storage (can be upgraded to AES-256)
4. **Unique Vote Verification**: Compound index prevents duplicate votes
5. **Audit Logging**: All actions are logged with timestamp and user info
6. **CORS**: Enabled for localhost development

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
- Ensure MongoDB is running: `mongod` (local) or check Atlas connection
- Verify MONGODB_URI in `.env`

### CORS Error in Frontend
```
Access to XMLHttpRequest blocked by CORS policy
```
- Check VITE_API_URL in `.env.local`
- Ensure backend server is running
- Backend has CORS enabled for localhost:5173

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
- Change PORT in `.env` or stop the process using port 5000
- Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`

### JWT Token Issues
- Clear localStorage: Open DevTools → Application → Clear Local Storage
- Login again to get a new token

## Production Deployment

### Before Deployment

1. Update environment variables:
   ```
   NODE_ENV=production
   JWT_SECRET=<strong-random-string>
   MONGODB_URI=<production-mongodb-url>
   ```

2. Update CORS origin in backend/server.js:
   ```javascript
   origin: 'https://yourdomain.com'
   ```

3. Build frontend:
   ```bash
   npm run build
   ```

4. Setup SSL/TLS certificates

5. Implement additional security:
   - Rate limiting
   - Input validation
   - CSRF protection
   - Security headers

## Next Steps

1. ✅ Database integration with MongoDB
2. ✅ Backend API with role-based access
3. ✅ Frontend API client integration
4. **TODO**: Replace all mock data with API calls (in progress)
5. **TODO**: Set up email verification
6. **TODO**: Implement vote encryption (AES-256)
7. **TODO**: Create admin dashboard with statistics
8. **TODO**: BLO dashboard for voter management
9. **TODO**: Automated testing
10. **TODO**: Production deployment guide

## Support

For issues or questions:
1. Check MongoDB connection
2. Verify environment variables
3. Check browser console for errors
4. Review backend server logs
5. Ensure both frontend and backend servers are running

---

**Last Updated**: March 23, 2026
