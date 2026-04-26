# Online Voting System - Backend API

Express.js REST API server for the Online Voting System.

## 📋 Structure

```
backend/
├── models/           # MongoDB schemas
├── routes/           # API endpoints
├── middleware/       # Auth & audit middleware
├── server.js        # Main Express server
├── package.json     # Dependencies
└── .env             # Environment config
```

## 🚀 Getting Started

```bash
npm install
npm start           # Production mode
npm run dev         # Development with nodemon
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new voter
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user [Protected]

### Elections
- `GET /api/elections` - List all elections
- `GET /api/elections/active/:constituency` - Get active election
- `POST /api/elections` - Create election [Admin]
- `GET /api/elections/:electionId/candidates/:constituency` - Get candidates
- `POST /api/elections/:electionId/candidates` - Add candidate [Admin]

### Votes
- `POST /api/votes/cast` - Cast vote [Voter]
- `GET /api/votes/stats/admin` - Admin statistics [Admin]
- `GET /api/votes/stats/blo` - BLO statistics [BLO]
- `GET /api/votes/results/:electionId/:constituency` - Election results [Admin]

### Voters
- `GET /api/voters/constituency` - Constituency voters [BLO]
- `GET /api/voters/registrations/pending` - Pending registrations [BLO]
- `PATCH /api/voters/registrations/:id/approve` - Approve voter [BLO]
- `PATCH /api/voters/registrations/:id/reject` - Reject voter [BLO]
- `GET /api/voters/:voterId` - Voter details [Protected]

### Admin
- `GET /api/admin/users` - All users [Admin]
- `GET /api/admin/blos` - All BLOs [Admin]
- `POST /api/admin/blos` - Create BLO [Admin]
- `GET /api/admin/stats/constituencies` - Constituency stats [Admin]
- `GET /api/admin/stats/constituency/:name` - Specific constituency [Admin]
- `GET /api/admin/audit-logs` - Audit logs [Admin]
- `GET /api/admin/dashboard/summary` - Dashboard summary [Admin]

## 🔐 Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

Tokens expire after 7 days.

## 📊 Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'voter' | 'blo' | 'admin',
  verified: Boolean,
  constituency: String,
  hasVoted: Boolean,
  voterId: String,
  managedVoters: [ObjectId]
}
```

### Election
```javascript
{
  title: String,
  description: String,
  startTime: Date,
  endTime: Date,
  status: 'upcoming' | 'active' | 'closed',
  constituencies: [String],
  isLocked: Boolean,
  createdBy: ObjectId
}
```

### Vote
```javascript
{
  voterId: ObjectId (Voter),
  electionId: ObjectId,
  candidateId: ObjectId,
  constituency: String,
  encryptedVoteData: String,
  voteHash: String (unique),
  timestamp: Date
}
```

### Other Models
- `Candidate` - Party representatives
- `VoterRegistration` - Pending/approved/rejected registrations
- `ConstituencyStats` - Real-time voting statistics
- `AuditLog` - System action history

## 🛡️ Middleware

### Authentication Middleware
Validates JWT tokens and populates `req.user`.

### Role Middleware
Checks if user has required role(s).

### Audit Middleware
Logs all successful API actions to database.

## ⚙️ Configuration

### Environment Variables (.env)
```
MONGODB_URI=mongodb://localhost:27017/online-voting-system
PORT=5000
JWT_SECRET=your_secret_key
NODE_ENV=development
```

### CORS
- Development: `http://localhost:5173`
- Production: Update in server.js

## 🧪 Error Handling

Standard error responses:
```json
{
  "success": false,
  "message": "Error description"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not found
- `500` - Server error

## 🔒 Security Features

- Password hashing with bcryptjs (10+ rounds)
- JWT token validation
- Role-based access control
- Duplicate vote prevention (compound index)
- Input validation with express-validator
- CORS enabled for specific origins
- Audit logging of all actions

## 📈 Vote Statistics

### Vote Encryption
Votes are stored as Base64-encoded JSON:
```javascript
{
  electionId: String,
  candidateId: String,
  voterId: String,
  timestamp: ISO8601
}
```

Can be upgraded to AES-256 encryption.

### Compound Index
```javascript
Vote.collection.createIndex({ voterId: 1, electionId: 1 }, { unique: true })
```
Prevents duplicate voting per voter per election.

## 💡 Usage Examples

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Voter",
    "email": "john@example.com",
    "password": "secure123",
    "constituency": "Delhi-Central"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "secure123"
  }'
```

### Cast Vote
```bash
curl -X POST http://localhost:5000/api/votes/cast \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "electionId": "60d5ec49c1234567890abcde",
    "candidateId": "60d5ecaac5678901234fabcd",
    "constituency": "Delhi-Central"
  }'
```

## 🚀 Deployment

### Using PM2
```bash
npm install -g pm2
pm2 start server.js
pm2 save
```

### Using Docker
Create Dockerfile and deploy to Docker Hub or container registry.

### Production Checklist
- [ ] Update JWT_SECRET to strong random string
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS/SSL
- [ ] Update CORS origin
- [ ] Setup MongoDB backups
- [ ] Configure rate limiting
- [ ] Enable input validation
- [ ] Setup error monitoring (Sentry, etc.)
- [ ] Configure logging service
- [ ] Setup automated tests

## 📝 Notes

- All timestamps use ISO8601 format
- Passwords are never returned in responses
- Vote data includes encryption capability
- Audit logs store only non-sensitive action details
- BLO access is limited to their assigned constituency

---

**Version**: 1.0.0  
**Last Updated**: March 23, 2026
