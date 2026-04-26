# Quick Start Guide

Get the Online Voting System running in 5 minutes.

## Prerequisites
- Node.js 16+ (`node --version`)
- MongoDB running locally or MongoDB Atlas account
- npm or yarn

## Step 1: Clone/Navigate to Project
```bash
cd Online-Voting-System
```

## Step 2: Start Backend (Terminal 1)
```bash
cd backend
npm install
npm start
```

Expected output:
```
MongoDB connected
Server is running on port 5000
```

## Step 3: Start Frontend (Terminal 2)
```bash
# From project root
npm install
npm run dev
```

Expected output:
```
VITE v... ready in ... ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

## Step 4: Open in Browser
Navigate to: **http://localhost:5173**

## Step 5: Login with Demo Credentials

### Voter
- Email: `rajesh@example.com`
- Password: `voter123`

### BLO
- Email: `anil.blo@gov.in`  
- Password: `blo123`

### Admin
- Email: `admin@eci.gov.in`
- Password: `admin123`

## Verify Everything Works

### ✓ Backend Health
```bash
curl http://localhost:5000/health
```

### ✓ MongoDB Connected
Look for "MongoDB connected" in Terminal 1

### ✓ Login Works
Click "Login" button and use demo credentials

### ✓ See Elections
After login, you should see active elections

### ✓ Cast Vote (as Voter)
If election is active, navigate to "Cast Your Vote"

## File Locations

| File | Purpose |
|------|---------|
| `backend/server.js` | API server entry point |
| `backend/models/` | MongoDB schemas |
| `backend/routes/` | API endpoints |
| `backend/.env` | Backend configuration |
| `src/lib/apiClient.ts` | Frontend API client |
| `src/contexts/AuthContext.tsx` | Authentication logic |
| `.env.local` | Frontend configuration |

## Troubleshooting

### Port 5000 Already in Use
```bash
# Change PORT in backend/.env
# Or kill process:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Error
```bash
# Start MongoDB
mongod

# Or update in backend/.env:
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/...
```

### Can't Login
1. Check backend console for errors
2. Clear browser localStorage
3. Verify .env files are correct
4. Restart both servers

## What Happens Next?

1. **Voter Role**: See active elections → Cast vote → Get confirmation
2. **BLO Role**: See pending voters → Approve/reject registrations → View statistics
3. **Admin Role**: Create elections → Manage BLOs → View all statistics

## Key Features to Test

### Frontend
- [x] Register new voter
- [x] Login with different roles
- [x] View elections
- [x] Cast vote (if available)
- [x] View confirmation

### Backend
- [x] JWT authentication
- [x] Role-based access
- [x] Vote storage
- [x] Statistics
- [x] Audit logging

## Commands Reference

```bash
# Backend
cd backend
npm install       # Install dependencies
npm start         # Run server
npm run dev       # Run with nodemon (watch mode)

# Frontend
npm install       # Install dependencies
npm run dev       # Dev server
npm run build     # Production build
npm run lint      # Check code style

# MongoDB (if local)
mongod            # Start MongoDB daemon
mongo             # Connect to shell
```

## API Examples

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "rajesh@example.com", "password": "voter123"}'
```

### Get Elections
```bash
curl http://localhost:5000/api/elections
```

### Cast Vote (requires token)
```bash
curl -X POST http://localhost:5000/api/votes/cast \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"electionId": "xxx", "candidateId": "yyy", "constituency": "Delhi-Central"}'
```

## Documentation

- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Detailed setup
- **[INTEGRATION_COMPLETE.md](./INTEGRATION_COMPLETE.md)** - Architecture overview
- **[backend/README.md](./backend/README.md)** - API documentation
- **[README.md](./README.md)** - Project overview

## Need Help?

1. Check logs in both terminals for errors
2. Read the detailed [DATABASE_SETUP.md](./DATABASE_SETUP.md)
3. Verify environment variables in `.env` files
4. Ensure MongoDB is running
5. Clear browser cache and localStorage

---

**Status**: ✅ Ready to use

**Happy Voting!** 🇮🇳
