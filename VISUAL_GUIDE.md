# Visual Guide - Where to Find Activity Tracking

## 🔐 Login First

### Admin Login
```
URL: http://localhost:8080/login
Email: admin@eci.gov.in
Password: admin123
Select: "Admin" button
```

### BLO Login
```
URL: http://localhost:8080/login
Email: anil.blo@gov.in
Password: blo123
Select: "BLO" button
```

---

## 📊 Admin Activity Tracking

### Step 1: Go to Admin Dashboard
```
After login → Click "Admin Dashboard" link in navigation
```

### Step 2: Find User Activity Tab
```
Dashboard Page
├── Tab Bar at top
│   ├── Elections        ← Click "User Activity" here
│   ├── Candidates       ↓
│   ├── Results          ↓
│   ├── ⭐ User Activity ← THIS ONE
│   └── Audit Logs
```

### Step 3: View Activity Feed
```
┌─────────────────────────────────────┐
│ User Activity                       │
├─────────────────────────────────────┤
│ Filter: [▼ ALL ACTIVITIES]          │
├─────────────────────────────────────┤
│ 📅 3/26/2026 2:30 PM                │
│ 🔐 Login [voter]                    │
│ Rajesh Kumar                        │
│ rajesh@example.com                  │
├─────────────────────────────────────┤
│ 📅 3/26/2026 2:29 PM                │
│ 🟢 Vote Cast [voter]                │
│ Priya Singh                         │
│ electionId: 65f2a4b8...             │
├─────────────────────────────────────┤
│ More activities...                  │
└─────────────────────────────────────┘
```

### Step 4: Use Filters
```
Click Filter Dropdown:
├── All Activities (default)
├── 🔵 Logins
├── 🟢 Vote Cast
├── 🟣 Registrations
└── 🟢 Voter Verified
```

---

## 👷 BLO Activity Tracking

### Step 1: Go to BLO Dashboard
```
After login → Click "BLO Dashboard" link in navigation
```

### Step 2: Find Activity Logs Tab
```
Dashboard Page
├── Tab Bar
│   ├── Voter Verification
│   ├── ⭐ Activity Logs       ← THIS ONE
│   └── Reports
```

### Step 3: View Constituency Activities
```
┌──────────────────────────────────────┐
│ Voter Activity Monitor               │
├──────────────────────────────────────┤
│ Statistics (Updated):                │
│ • Total Voters: 150                  │
│ • Verified: 145                      │
│ • Voted: 89                          │
│ • Pending: 5                         │
├──────────────────────────────────────┤
│ Filter: [▼ ALL ACTIVITIES]           │
├──────────────────────────────────────┤
│ 📅 3/26/2026 2:28 PM                │
│ 🟣 Registration [voter]             │
│ Vikram Patel                        │
│ vikram@example.com                  │
├──────────────────────────────────────┤
│ Activity Feed (Constituency Only)    │
└──────────────────────────────────────┘
```

### Step 4: Monitor Specific Voters
```
Activity shown only for:
✅ Voters in your constituency
✅ Verifications you approved
✅ Registrations awaiting approval
```

---

## 🎨 Activity Badge Colors

```
┌──────────────────────────────────────┐
│ Activity Type Legend                 │
├──────────────────────────────────────┤
│ 🔵 Login              → Blue background│
│ 🟢 Vote Cast          → Green background │
│ 🟣 Registration       → Purple background │
│ 🟢 Voter Verified     → Emerald background │
│ 🟠 Created/Added      → Orange background │
└──────────────────────────────────────┘
```

---

## 📱 Dashboard Overview

### Admin Dashboard Layout
```
┌─ Admin Control Panel ──────────────┐
│ Administrator: [Name]              │
├────────────────────────────────────┤
│ Statistics Cards:                  │
│ ├─ Elections: 3                    │
│ ├─ Candidates: 8                   │
│ ├─ Active Voters: 2,456            │
│ └─ Verified: 2,234                 │
├────────────────────────────────────┤
│ [Elections] [Candidates] [Results] │
│ [⭐ User Activity] [Audit Logs]     │
│                                    │
│ Activity Feed Below ↓              │
└────────────────────────────────────┘
```

### BLO Dashboard Layout
```
┌─ BLO Dashboard ────────────────────┐
│ Block Level Officer: [Name]        │
│ Constituency: [Name]               │
├────────────────────────────────────┤
│ Statistics Cards:                  │
│ ├─ Total Voters: 150               │
│ ├─ Voted: 89                       │
│ ├─ Verified: 145                   │
│ └─ Pending: 5                      │
├────────────────────────────────────┤
│ [Voter Verification]               │
│ [⭐ Activity Logs] [Reports]        │
│                                    │
│ Activity Feed Below ↓              │
└────────────────────────────────────┘
```

---

## 🔍 What to Look For

### When Viewing Activities

#### Activity Entry Shows:
```
┌─ Activity Card ─────────────────────┐
│                                     │
│ 📅 [TIMESTAMP]                      │
│ 🏷️  [ACTION TYPE - COLORED BADGE]  │
│ 👤 [USER NAME]                      │
│ 📧 [USER EMAIL / METADATA]          │
│                                     │
└─────────────────────────────────────┘
```

#### Example Activity Cards

**Login Activity:**
```
📅 3/26/2026, 2:30:15 PM
🔐 Login [voter]
Rajesh Kumar
rajesh@example.com
```

**Vote Activity:**
```
📅 3/26/2026, 2:29:42 PM
🟢 Vote Cast [voter]
Priya Singh
electionId: 65f2a4b8, candidateId: 65f2a4d1
```

**Registration Activity:**
```
📅 3/26/2026, 2:15:30 PM
🟣 User Registration [voter]
Vikram Patel
vikram@example.com
```

**Verification Activity:**
```
📅 3/26/2026, 1:45:20 PM
🟢 Voter Verified [blo]
Anil Sharma (BLO)
verifiedUser: 65f2a5c3
```

---

## 🎯 Quick Navigation Map

### From Login Page
```
Login Page
├─ Login as Admin
│  └─ Admin Dashboard
│     └─ User Activity Tab ← ACTIVITY TRACKING
│
└─ Login as BLO
   └─ BLO Dashboard
      └─ Activity Logs Tab ← ACTIVITY TRACKING
```

### From Navigation Menu (After Login)
```
Navigation Menu
├─ Admin Dashboard (if admin role)
│  └─ User Activity tab
│
├─ BLO Dashboard (if BLO role)
│  └─ Activity Logs tab
│
├─ Voter Dashboard (if voter role)
│  └─ No activity tracking for voters
│
└─ Logout
```

---

## 🔧 Filter Controls

### How to Filter Activities

```
Step 1: Locate filter in activity section
        [▼ Filter by action]

Step 2: Click dropdown arrow
        ↓

Step 3: Select desired activity
        • All Activities      (default, shows all)
        • 🔵 Login          (user authentication)
        • 🟢 Vote Cast      (voting events)
        • 🟣 Registration   (new registrations)
        • 🟢 Voter Verified (verification events)

Step 4: View filtered results
        Only selected activity type shown
```

---

## ⏰ Timestamp Interpretation

### Activity Timestamps Show:
```
3/26/2026, 2:30:15 PM
├─ Date: 3/26/2026 (March 26, 2026)
├─ Time: 2:30:15 PM (2 hours, 30 minutes, 15 seconds PM)
└─ Precision: Accurate to the second
```

### Time Order:
```
↑ Most recent (top)
│
├─ 3/26/2026, 2:30:15 PM  ← Latest
├─ 3/26/2026, 2:29:42 PM
├─ 3/26/2026, 2:15:30 PM
│
↓ Oldest (bottom)
```

---

## 📊 Key Metrics Explained

### Admin sees system-wide:
- ✅ All activities across all constituencies
- ✅ All user types (voter, blo, admin)
- ✅ Global statistics and trends
- ✅ Complete audit trail

### BLO sees constituency-specific:
- ✅ Only their assigned constituency
- ✅ Voter activities in their area
- ✅ Verification activities
- ✅ Local statistics and trends

---

## 🚀 Quick Tips

✅ **Refresh Dashboard**: F5 to reload latest activities  
✅ **Real-time Updates**: Activities appear immediately  
✅ **Filter Repeatedly**: Change filters as needed  
✅ **Check Timestamps**: Verify when activity occurred  
✅ **Monitor Trends**: Look for patterns in user activity  
✅ **Track Voters**: Follow specific voter journeys  

---

## ❓ Common Questions

**Q: Why can't I see all activities?**
A: You only see activities relevant to your role/constituency

**Q: How often do activities update?**
A: Real-time - they appear immediately after user actions

**Q: Can I see past activities?**
A: Yes - scroll down to load more historical activities

**Q: How far back do logs go?**
A: All activities since system deployment are logged

**Q: Can activities be deleted?**
A: No - logs are immutable for security/compliance

---

**Happy Monitoring! 🎯**
