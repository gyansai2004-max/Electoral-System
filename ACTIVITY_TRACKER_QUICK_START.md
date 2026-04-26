# Real-Time Activity Tracking - Quick Start Guide

## 🚀 System Status
✅ **Backend**: Running on `http://localhost:5000`  
✅ **Frontend**: Running on `http://localhost:8080`  
✅ **Database**: MongoDB connected  
✅ **Activity Tracking**: LIVE & OPERATIONAL

---

## 🔑 Test Credentials

### **Admin Account** 👨‍💼
- **Email**: `admin@eci.gov.in`
- **Password**: `admin123`
- **Access**: Full system monitoring, all constituencies

### **BLO Account** 📋
- **Email**: `anil.blo@gov.in`  
- **Password**: `blo123`
- **Access**: Constituency-specific monitoring (Delhi North)

### **Voter Account** 🗳️
- **Email**: `rajesh@example.com`
- **Password**: `voter123`
- **Constituency**: Mumbai Central

---

## 🎮 How to View Activity Tracking

### **Option 1: Admin Dashboard**

1. **Login**
   - Go to `http://localhost:8080/login`
   - Enter: `admin@eci.gov.in` / `admin123`
   - Click "Admin" button to use admin credentials

2. **View Activities**
   - Click **Admin Dashboard** link (appears after login)
   - Click **"User Activity"** tab in the dashboard
   - You'll see real-time activity feed from all users

3. **Features Available**
   - ✅ View all system activities
   - ✅ Filter by action type (dropdown at top right)
   - ✅ See timestamp of each activity
   - ✅ View user roles and emails
   - ✅ Monitor voting patterns

### **Option 2: BLO Dashboard**

1. **Login**
   - Go to `http://localhost:8080/login`
   - Enter: `anil.blo@gov.in` / `blo123`
   - Click "BLO" button to use BLO credentials

2. **View Activities**
   - Click **BLO Dashboard** link
   - Click **"Activity Logs"** tab
   - See activities from your constituency

3. **Features Available**
   - ✅ View voter activities in your constituency
   - ✅ See updated statistics (total voters, verified, voted)
   - ✅ Filter activities by type
   - ✅ Monitor pending verifications
   - ✅ Track individual voter activity

---

## 📊 Activities Being Tracked

The system automatically logs:

| Activity | Who Sees | Where |
|----------|----------|-------|
| **Login** | Admin (all), BLO (constituency only) | Activity tabs |
| **Vote Cast** | Admin (all), BLO (constituency only) | Activity tabs |
| **Registration** | Admin (all), BLO (constituency only) | Activity tabs |
| **Voter Verified** | Admin (all), BLO (constituency only) | Activity tabs |
| **Election Created** | Admin only | Activity tabs |

---

## 🧪 Testing Activity Tracking

### **Test 1: Create Login Activity**
1. **Step 1**: Go to login page
2. **Step 2**: Enter any voter credentials and login
3. **Step 3**: Go to Admin Dashboard → User Activity
4. **Expected**: You should see "Login" activity appear

### **Test 2: Create Vote Activity**
1. **Step 1**: Login as voter (rajesh@example.com)
2. **Step 2**: Navigate to vote page
3. **Step 3**: Cast a vote for a candidate
4. **Step 4**: Go to Admin Dashboard → User Activity  
5. **Expected**: "Vote Cast" activity appears with timestamp

### **Test 3: Monitor Constituency**
1. **Step 1**: Login as BLO
2. **Step 2**: Click BLO Dashboard
3. **Step 3**: Click "Activity Logs" tab
4. **Expected**: See only activities from Delhi North constituency

### **Test 4**: Filter Activities
1. **Step 1**: Open Admin/BLO Activity tab
2. **Step 2**: Click "Filter by action" dropdown
3. **Step 3**: Select "Vote Cast"
4. **Expected**: Only vote activities shown

---

## 🔍 What You'll See

### **Activity Card Example**
```
📅 3/26/2026, 2:30:15 PM
🔐 Vote Cast [voter role]
👤 Rajesh Kumar
📊 electionId: 65f2a4b8..., candidateId: 65f2a4d1...
```

### **Color Codes**
- 🔵 **Blue**: Login events
- 🟢 **Green**: Vote cast events
- 🟣 **Purple**: Registration events
- 🟢 **Emerald**: Voter verification events
- 🟠 **Orange**: Creation/admin actions

---

## 📈 Dashboard Stats

### **Admin Dashboard**
- Elections count
- Total candidates
- Recent activities counter

### **BLO Dashboard**
- **Total Voters**: Count in your constituency
- **Verified**: How many verified voters
- **Voted**: How many cast votes
- **Pending**: Pending verifications
- **Recent Activities**: Last 10 activities

---

## 🔧 Developer Commands

### **Stop/Restart Servers**
```powershell
# Kill all Node processes
Get-Process node | Stop-Process -Force

# Restart backend
cd backend
node server.js

# Restart frontend (from root)
npm run dev
```

### **View Database Activities**
```javascript
// In MongoDB client:
db.auditlegs.find().sort({timestamp: -1}).limit(10)
```

### **Check API Endpoints**
```
GET http://localhost:5000/admin/activity-logs?limit=20
GET http://localhost:5000/admin/recent-activity
GET http://localhost:5000/voters/blo/activity-logs
GET http://localhost:5000/voters/blo/activity-summary
```

---

## 📱 Mobile Access

The activity tracking works on mobile devices too!
- Access: `http://192.168.0.100:8080` from your phone
- Full responsive design on Activity tabs

---

## ⚙️ Advanced Features

### **Pagination**
- Activities auto-limit to 50 (admin) or configurable
- Scroll down to load more activities

### **Auto-Refresh**
- Activities update in real-time
- No manual refresh needed

### **Metadata**
- Email addresses logged with activities
- IP addresses recorded (security)
- Timestamps precise to seconds

---

## 🐛 Troubleshooting

### **Activity tab shows "Loading..."**
- Check backend is running: `http://localhost:5000/health` should return 200
- Verify database connection in terminal

### **No activities showing**
- Users must perform actions for activities to log
- Try: Login → Navigate → Vote → Check dashboard
- Activities appear immediately after actions

### **Filter dropdown not working**
- Refresh page with Ctrl+F5
- Clear browser cache
- Try in private/incognito mode

### **Stats not updating**
- Refresh the page
- Wait 2-3 seconds for database to update
- Check that users are in the same constituency

---

## 📚 Documentation

For detailed technical documentation:
- **Full Guide**: `ACTIVITY_TRACKING.md`
- **Setup Guide**: `DATABASE_SETUP.md`
- **Integration Notes**: `INTEGRATION_COMPLETE.md`

---

## ✅ Verification Checklist

Before using activity tracking in production:

- [ ] Backend running and MongoDB connected
- [ ] Frontend accessible at localhost:8080
- [ ] Login works with test credentials
- [ ] Admin can see User Activity tab
- [ ] BLO can see Activity Logs tab
- [ ] Filter dropdown functional
- [ ] Real-time updates working
- [ ] Timestamps displaying correctly
- [ ] User roles showing properly
- [ ] No console errors in browser

---

## 🆘 Support

If everything works, you now have:

✅ **Full Activity Monitoring System**  
✅ **Real-time Dashboards**  
✅ **Complete Audit Trail**  
✅ **Constituency-Scoped Visibility**  
✅ **Enterprise-Grade Logging**  

**System is production-ready! 🚀**
