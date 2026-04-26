import express from 'express';
import User from '../models/User.js';
import VoterRegistration from '../models/VoterRegistration.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import Election from '../models/Election.js';
import AuditLog from '../models/AuditLog.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all voters in a constituency (BLO only - their constituency)
router.get('/constituency', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const bloUser = await User.findById(req.user._id);
    const voters = await User.find({
      constituency: bloUser.constituency,
      role: 'voter',
    }).select('-password');

    res.json({ success: true, voters });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get pending voter registrations (BLO only - their constituency)
router.get('/registrations/pending', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const bloUser = await User.findById(req.user._id);
    const registrations = await VoterRegistration.find({
      constituency: bloUser.constituency,
      status: 'pending',
    });

    // Convert _id to id for frontend compatibility
    const mappedRegistrations = registrations.map((reg) => ({
      id: reg._id.toString(),
      name: reg.name,
      email: reg.email,
      constituency: reg.constituency,
      status: reg.status,
      documentType: reg.documentType,
      submittedAt: reg.submittedAt,
    }));

    res.json({ success: true, registrations: mappedRegistrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Verify/Approve voter (BLO only)
router.patch('/registrations/:registrationId/approve', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { voterId } = req.body;

    const registration = await VoterRegistration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found',
      });
    }

    // Verify the voter belongs to BLO's constituency
    const bloUser = await User.findById(req.user._id);
    if (registration.constituency !== bloUser.constituency) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized - Not your constituency',
      });
    }

    // Update registration
    registration.status = 'approved';
    registration.approvedBy = req.user._id;
    registration.approvalDate = new Date();
    await registration.save();

    // Update or create user
    let user = await User.findOne({ email: registration.email });
    if (!user) {
      user = new User({
        name: registration.name,
        email: registration.email,
        password: Math.random().toString(36).slice(-10),
        role: 'voter',
        constituency: registration.constituency,
        verified: true,
        voterId: voterId,
      });
    } else {
      user.verified = true;
      user.voterId = voterId;
    }

    await user.save();
    registration.userId = user._id;
    await registration.save();

    // Update ConstituencyStats for active elections
    const activeElections = await Election.find({ status: 'active', constituencies: registration.constituency });
    for (const el of activeElections) {
      await ConstituencyStats.findOneAndUpdate(
        { electionId: el._id, constituency: registration.constituency },
        { $inc: { pendingVerification: -1, verifiedCount: 1 } }
      );
    }

    // Create AuditLog
    await AuditLog.create({
      action: 'Voter Verified',
      userId: user._id,
      userName: user.name,
      role: 'voter',
      metadata: JSON.stringify({
        message: 'Voter registration approved by BLO',
        approvedBy: req.user._id,
      }),
    });

    res.json({
      success: true,
      message: 'Voter approved successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        verified: user.verified,
      },
    });
  } catch (error) {
    console.error('Approve error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Reject voter registration (BLO only)
router.patch('/registrations/:registrationId/reject', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { rejectionReason } = req.body;

    const registration = await VoterRegistration.findById(registrationId);
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found',
      });
    }

    registration.status = 'rejected';
    registration.rejectionReason = rejectionReason;
    await registration.save();

    // Update ConstituencyStats for active elections
    const activeElections = await Election.find({ status: 'active', constituencies: registration.constituency });
    for (const el of activeElections) {
      await ConstituencyStats.findOneAndUpdate(
        { electionId: el._id, constituency: registration.constituency },
        { $inc: { totalVoters: -1, pendingVerification: -1 } }
      );
    }

    // Create AuditLog
    if (registration.userId) {
      await AuditLog.create({
        action: 'Voter Rejected',
        userId: registration.userId,
        userName: registration.name,
        role: 'voter',
        metadata: JSON.stringify({
          message: 'Voter registration rejected by BLO',
          reason: rejectionReason,
          rejectedBy: req.user._id,
        }),
      });
    }

    res.json({
      success: true,
      message: 'Voter registration rejected',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get voter details (BLO can see voters in their constituency)
router.get('/:voterId', authMiddleware, async (req, res) => {
  try {
    const { voterId } = req.params;
    const voter = await User.findById(voterId).select('-password');

    if (!voter) {
      return res.status(404).json({
        success: false,
        message: 'Voter not found',
      });
    }

    // Check access: BLO can only see voters in their constituency
    if (req.user.role === 'blo') {
      const bloUser = await User.findById(req.user._id);
      if (voter.constituency !== bloUser.constituency) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized',
        });
      }
    }

    res.json({ success: true, voter });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get voter registration status
router.get('/registration/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const registration = await VoterRegistration.findOne({ email });

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'No registration found',
      });
    }

    res.json({ success: true, registration });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// BLO: Get activity logs for their constituency
router.get('/blo/activity-logs', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const bloUser = await User.findById(req.user._id);
    const { limit = 50, offset = 0 } = req.query;

    // Get all voters in BLO's constituency
    const voters = await User.find({
      constituency: bloUser.constituency,
      role: 'voter',
    }).select('_id');

    const voterIds = voters.map(v => v._id);

    // Get activity logs for these voters
    const logs = await AuditLog.find({
      userId: { $in: voterIds },
    })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('userId', 'name email role');

    const total = await AuditLog.countDocuments({
      userId: { $in: voterIds },
    });

    // Map logs to include id field for frontend
    const mappedLogs = logs.map((log) => ({
      id: log._id.toString(),
      action: log.action,
      userName: log.userId?.name || 'Unknown User',
      timestamp: log.timestamp,
      metadata: log.metadata,
      userId: log.userId?._id?.toString(),
    }));

    res.json({
      success: true,
      logs: mappedLogs,
      total,
      constituency: bloUser.constituency,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// BLO: Get voter activity history (for a specific voter in their constituency)
router.get('/blo/voter-activity/:voterId', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const bloUser = await User.findById(req.user._id);
    const { voterId } = req.params;
    const { limit = 30 } = req.query;

    // Verify voter is in BLO's constituency
    const voter = await User.findById(voterId);
    if (!voter || voter.constituency !== bloUser.constituency || voter.role !== 'voter') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized - Voter not in your constituency',
      });
    }

    const logs = await AuditLog.find({ userId: voterId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      voter: {
        id: voter._id,
        name: voter.name,
        email: voter.email,
        verified: voter.verified,
        hasVoted: voter.hasVoted,
      },
      activities: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// BLO: Get activity summary for their constituency
router.get('/blo/activity-summary', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const bloUser = await User.findById(req.user._id);

    // Get all voters in constituency
    const voterStats = await User.countDocuments({
      constituency: bloUser.constituency,
      role: 'voter',
    });

    const verifiedVoters = await User.countDocuments({
      constituency: bloUser.constituency,
      role: 'voter',
      verified: true,
    });

    const votedVoters = await User.countDocuments({
      constituency: bloUser.constituency,
      role: 'voter',
      hasVoted: true,
    });

    // Get pending registrations
    const pendingRegistrations = await VoterRegistration.countDocuments({
      constituency: bloUser.constituency,
      status: 'pending',
    });

    // Get recent activities
    const voters = await User.find({
      constituency: bloUser.constituency,
      role: 'voter',
    }).select('_id');

    const voterIds = voters.map(v => v._id);
    const recentActivities = await AuditLog.find({
      userId: { $in: voterIds },
    })
      .sort({ timestamp: -1 })
      .limit(10)
      .populate('userId', 'name email role');

    // Map activities to include id field
    const mappedActivities = recentActivities.map((activity) => ({
      id: activity._id.toString(),
      action: activity.action,
      userName: activity.userId?.name || 'Unknown User',
      timestamp: activity.timestamp,
      metadata: activity.metadata,
    }));

    res.json({
      success: true,
      summary: {
        totalVoters: voterStats,
        verifiedVoters,
        votedVoters,
        pendingVerifications: pendingRegistrations,
        unverifiedVoters: voterStats - verifiedVoters,
      },
      recentActivities: mappedActivities,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
