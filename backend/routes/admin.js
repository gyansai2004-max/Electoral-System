import express from 'express';
import User from '../models/User.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import AuditLog from '../models/AuditLog.js';
import Candidate from '../models/Candidate.js';
import Election from '../models/Election.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all users (admin only)
router.get('/users', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password');

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all BLOs
router.get('/blos', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const blos = await User.find({ role: 'blo' }).select('-password');
    res.json({ success: true, blos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create BLO (admin only)
router.post('/blos', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name, email, password, constituency } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists',
      });
    }

    const blo = new User({
      name,
      email,
      password,
      role: 'blo',
      constituency,
      verified: true,
    });

    await blo.save();

    // Create AuditLog
    await AuditLog.create({
      action: 'BLO Created',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'New BLO created',
        bloId: blo._id,
        bloName: name,
        constituency,
      }),
    });

    res.status(201).json({
      success: true,
      message: 'BLO created successfully',
      user: {
        id: blo._id,
        name: blo.name,
        email: blo.email,
        role: blo.role,
        constituency: blo.constituency,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete BLO (admin only)
router.delete('/blos/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const blo = await User.findOne({ _id: id, role: 'blo' });
    if (!blo) {
      return res.status(404).json({ success: false, message: 'BLO not found' });
    }

    await User.findByIdAndDelete(id);

    // Create AuditLog
    await AuditLog.create({
      action: 'BLO Removed',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'BLO deleted',
        bloId: id,
        bloName: blo.name,
      }),
    });

    res.json({ success: true, message: 'BLO successfully deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update BLO (admin only)
router.patch('/blos/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const blo = await User.findOneAndUpdate({ _id: id, role: 'blo' }, updates, { new: true }).select('-password');
    if (!blo) {
      return res.status(404).json({ success: false, message: 'BLO not found' });
    }

    // Create AuditLog
    await AuditLog.create({
      action: 'BLO Updated',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'BLO details updated',
        bloId: id,
        updates,
      }),
    });

    res.json({ success: true, message: 'BLO updated successfully', user: blo });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get constituency statistics (admin only)
router.get('/stats/constituencies', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const stats = await ConstituencyStats.find()
      .populate('electionId')
      .sort({ 'electionId.startTime': -1 });

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get statistics for specific constituency (admin only)
router.get('/stats/constituency/:name', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { name } = req.params;
    const stats = await ConstituencyStats.find({ constituency: name })
      .populate('electionId')
      .sort({ 'electionId.startTime': -1 });

    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get audit logs (admin only)
router.get('/audit-logs', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { userId, action, limit = 100 } = req.query;
    const filter = {};

    if (userId) filter.userId = userId;
    if (action) filter.action = action;

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .populate('userId', 'name email');

    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get dashboard summary (admin only)
router.get('/dashboard/summary', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalVoters = await User.countDocuments({ role: 'voter' });
    const totalBLOs = await User.countDocuments({ role: 'blo' });
    const verifiedVoters = await User.countDocuments({ role: 'voter', verified: true });
    const totalVotes = await User.countDocuments({ role: 'voter', hasVoted: true });

    res.json({
      success: true,
      summary: {
        totalUsers,
        totalVoters,
        totalBLOs,
        verifiedVoters,
        totalVotes,
        unverifiedVoters: totalVoters - verifiedVoters,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get activity logs with filters (admin only)
router.get('/activity-logs', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { action, role, limit = 100, offset = 0 } = req.query;
    const filter = {};

    if (action) filter.action = action;
    if (role) filter.role = role;

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('userId', 'name email role');

    const total = await AuditLog.countDocuments(filter);

    res.json({
      success: true,
      logs,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get recent activity (admin only)
router.get('/recent-activity', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const logs = await AuditLog.find()
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .populate('userId', 'name email role constituency');

    // Group by action type
    const activitySummary = {};
    logs.forEach(log => {
      if (!activitySummary[log.action]) {
        activitySummary[log.action] = 0;
      }
      activitySummary[log.action]++;
    });

    res.json({
      success: true,
      recentLogs: logs,
      summary: activitySummary,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get user activity (admin only)
router.get('/user-activity/:userId', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50 } = req.query;

    const logs = await AuditLog.find({ userId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    const user = await User.findById(userId).select('name email role constituency');

    res.json({
      success: true,
      user,
      activities: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all candidates (admin only)
router.get('/candidates', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const candidates = await Candidate.find()
      .populate('electionId', 'title status')
      .sort({ createdAt: -1 });

    res.json({ success: true, candidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get elections with stats (admin only)
router.get('/elections', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const elections = await Election.find().sort({ startTime: -1 });
    
    // Get candidate count and stats for each election
    const electionsWithStats = await Promise.all(
      elections.map(async (el) => {
        const candidateCount = await Candidate.countDocuments({ electionId: el._id });
        const stats = await ConstituencyStats.find({ electionId: el._id });
        
        return {
          id: el._id.toString(),
          title: el.title,
          description: el.description,
          status: el.status,
          isLocked: el.isLocked,
          startTime: el.startTime,
          endTime: el.endTime,
          constituencies: el.constituencies || [],
          candidateCount,
          stats,
        };
      })
    );

    res.json({ success: true, elections: electionsWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
