# User Activity Tracking System

## Overview
The Online Voting System now includes comprehensive activity tracking that allows Admins and BLOs to monitor all user activities in real-time. Every user action is logged and can be viewed through their respective dashboards.

## Features Implemented

### 1. **Activity Logging**
All user activities are automatically logged to the `AuditLog` collection in MongoDB:
- User logins
- User registrations
- Vote casting
- Voter verifications
- Admin/BLO actions
- Election management activities

### 2. **Admin Activity Dashboard**
**Access**: Admin Dashboard → "User Activity" Tab

#### Features:
- **Real-time Activity Monitor**: View all system activities across all constituencies
- **Activity Filtering**: Filter by action type (Login, Vote Cast, Registration, Verifications)
- **Activity Summary**: Quick overview of all action types
- **Detailed Logs**: 
  - Timestamp
  - Action type with color-coded badges
  - User role
  - User email/metadata
  - IP address information

#### Backend Endpoints:
- `GET /admin/activity-logs` - Get paginated activity logs with filters
- `GET /admin/recent-activity` - Get recent activities with summary
- `GET /admin/user-activity/:userId` - Get specific user's activity history

### 3. **BLO Activity Dashboard**
**Access**: BLO Dashboard → "Activity Logs" Tab

#### Features:
- **Constituency-Specific View**: See only activities from voters in your constituency
- **Activity Filtering**: Same filtering options as admin
- **Activity Summary**: Shows for your constituency:
  - Total Voters
  - Verified Voters
  - Voted Count
  - Pending Verifications
  - Recent Activities (last 10)
- **Voter Activity Tracking**: View individual voter activity history

#### Backend Endpoints:
- `GET /voters/blo/activity-logs` - Get constituency activity logs
- `GET /voters/blo/activity-summary` - Get constituency activity summary
- `GET /voters/blo/voter-activity/:voterId` - Get specific voter's activity

## Database Schema

### AuditLog Model
```javascript
{
  userId: ObjectId (ref: User),          // ID of the user who performed the action
  userName: String,                       // Name of the user
  action: String,                         // Type of action (Login, Vote Cast, etc.)
  metadata: String,                       // JSON string with additional details
  role: String,                           // enum: ['voter', 'blo', 'admin']
  ipAddress: String,                      // IP address of the request
  timestamp: Date,                        // When the action occurred
  createdAt: Date,                        // Document creation time
  updatedAt: Date                         // Document update time
}
```

## Activity Types

### Voter Activities
| Action | Description | Logged By |
|--------|-------------|-----------|
| Login | User logs into the system | Audit Middleware |
| User Registration | New voter registration | Audit Middleware |
| Vote Cast | Voter casts a vote | Vote Route + Explicit Logging |
| Voter Verified | BLO approves voter registration | Voters Route |

### Admin Activities
| Action | Description | Logged By |
|--------|-------------|-----------|
| Election Created | New election is created | Admin Route |
| Election Updated | Election details modified | Admin Route |
| Candidate Added | New candidate registered | Admin Route |
| Admin Action | Generic admin operations | Audit Middleware |

### BLO Activities
| Action | Description |
|--------|-------------|
| Voter Approved | Voter registration approved |
| Voter Rejected | Voter registration rejected |
| Admin Update | Administrative updates |

## Frontend Implementation

### Admin Dashboard Updates
```typescript
// New state for activity tracking
const [recentActivities, setRecentActivities] = useState<any[]>([]);
const [selectedActivityFilter, setSelectedActivityFilter] = useState("all");

// New API calls
await apiClient.getRecentActivity(20);      // Get recent 20 activities
await apiClient.getActivityLogs();          // Get paginated logs
await apiClient.getUserActivity(userId);    // Get user's activities
```

### BLO Dashboard Updates
```typescript
// New state for activity tracking
const [activityLogs, setActivityLogs] = useState<any[]>([]);
const [activitySummary, setActivitySummary] = useState<any>(null);
const [selectedActivityFilter, setSelectedActivityFilter] = useState("all");

// New API calls
await apiClient.getBLOActivityLogs(50);     // Get 50 activity logs
await apiClient.getBLOActivitySummary();    // Get summary stats
await apiClient.getBLOVoterActivity(voterId); // Get voter's activity
```

## API Client Methods

### Admin Methods
```typescript
// Get activity logs with filters
async getActivityLogs(action?: string, role?: string, limit?: number, offset?: number)

// Get recent activities with summary
async getRecentActivity(limit?: number)

// Get specific user's activity history
async getUserActivity(userId: string, limit?: number)
```

### BLO Methods
```typescript
// Get activity logs for their constituency
async getBLOActivityLogs(limit?: number, offset?: number)

// Get activity summary for their constituency
async getBLOActivitySummary()

// Get specific voter's activity history
async getBLOVoterActivity(voterId: string, limit?: number)
```

## Color-Coded Activity Badges

| Activity Type | Color | Usage |
|--------------|-------|-------|
| Login | Blue | User authentication events |
| Vote Cast | Green | Voting activities |
| Registration | Purple | User registrations |
| Verified | Emerald | Verification events |
| Created/Added | Orange | Creation events |

## Security Considerations

1. **Role-Based Access Control**:
   - Admins can see all activities across all constituencies
   - BLOs can only see voter activities in their constituency
   - Voters cannot see activity logs

2. **IP Tracking**:
   - IP address of requestor is logged with each activity
   - Helps in detecting suspicious activities

3. **Immutable Logs**:
   - Activity logs cannot be modified or deleted
   - Provides audit trail for compliance

## Real-Time Monitoring

The system automatically logs activities in real-time as they occur:
- No manual intervention required
- Activities appear in logs immediately
- Dashboard refreshes show latest activities

## Usage Examples

### Admin Checking Recent System Activity
1. Go to Admin Dashboard
2. Click "User Activity" tab
3. View real-time activity feed
4. Use "Filter by action" dropdown to focus on specific activities

### BLO Monitoring Voter Activities
1. Go to BLO Dashboard
2. Click "Activity Logs" tab
3. See all voter activities in your constituency
4. Filter by voter actions (Login, Vote, Verification)
5. Monitor pending verifications in sidebar stats

### Admin Investigating User
1. Go to Admin Dashboard
2. Click "User Activity" tab
3. Note the user ID from activity log
4. Use "Get user activity" endpoint to view complete history

## Future Enhancements

Potential improvements for the activity tracking system:
- Real-time WebSocket updates for live activity feed
- Advanced analytics and reporting
- Activity export to CSV/PDF
- Custom date range filtering
- Activity retention policies
- Automated alerts for suspicious activities
- Machine learning for anomaly detection

## Troubleshooting

### Activities Not Showing Up
1. Verify backend is running: `npm run dev` in backend folder
2. Check MongoDB connection is active
3. Ensure users have performed actions (login, vote, etc.)
4. Check browser console for API errors

### Missing Activities
- Some activities may take a few seconds to appear
- Refresh the dashboard to see latest entries
- Check if user has appropriate permissions

### Performance Issues
- Implement pagination if viewing large datasets
- Use date filters to limit log entries
- Consider archiving old activity logs
