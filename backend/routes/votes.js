import express from 'express';
import crypto from 'crypto';
import Vote from '../models/Vote.js';
import User from '../models/User.js';
import Candidate from '../models/Candidate.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import AuditLog from '../models/AuditLog.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Cast vote (voter only)
router.post('/cast', authMiddleware, roleMiddleware(['voter']), async (req, res) => {
  try {
    const { electionId, candidateId, constituency } = req.body;
    const voterId = req.user._id;

    // Check if voter has already voted in this election
    const existingVote = await Vote.findOne({ voterId, electionId });
    if (existingVote) {
      return res.status(400).json({
        success: false,
        message: 'You have already voted in this election',
      });
    }

    // Verify candidate exists
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found',
      });
    }

    // Create encrypted vote data
    const voteData = {
      electionId: electionId.toString(),
      candidateId: candidateId.toString(),
      voterId: voterId.toString(),
      timestamp: new Date().toISOString(),
    };

    const encryptedVoteData = Buffer.from(JSON.stringify(voteData)).toString('base64');
    const voteHash = crypto
      .createHash('sha256')
      .update(encryptedVoteData + Date.now())
      .digest('hex');

    // Save vote
    const vote = new Vote({
      voterId,
      electionId,
      candidateId,
      constituency,
      encryptedVoteData,
      voteHash,
    });

    await vote.save();

    // Update user's hasVoted status
    await User.findByIdAndUpdate(voterId, { hasVoted: true });

    // Update constituency stats
    await ConstituencyStats.findOneAndUpdate(
      { electionId, constituency },
      { $inc: { votedCount: 1 } },
      { new: true }
    );

    // Log the vote casting activity
    await AuditLog.create({
      userId: voterId,
      userName: req.user.name,
      action: 'Vote Cast',
      metadata: JSON.stringify({
        electionId: electionId.toString().substring(0, 8),
        candidateId: candidateId.toString().substring(0, 8),
        constituency,
      }),
      role: req.user.role,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Vote cast successfully',
      voteId: vote._id,
      voteHash: vote.voteHash,
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get vote statistics for admin (entire system)
router.get('/stats/admin', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const stats = await ConstituencyStats.find().populate('electionId');
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get vote statistics for BLO (only their constituency)
router.get('/stats/blo', authMiddleware, roleMiddleware(['blo']), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const stats = await ConstituencyStats.find({
      constituency: user.constituency,
    }).populate('electionId');
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get vote results for a specific election and constituency (admin only)
router.get('/results/:electionId/:constituency', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { electionId, constituency } = req.params;

    const results = await Vote.aggregate([
      {
        $match: {
          electionId: require('mongoose').Types.ObjectId(electionId),
          constituency,
        },
      },
      {
        $group: {
          _id: '$candidateId',
          voteCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'candidates',
          localField: '_id',
          foreignField: '_id',
          as: 'candidate',
        },
      },
      { $unwind: '$candidate' },
      {
        $project: {
          candidate: '$candidate',
          voteCount: 1,
        },
      },
    ]);

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
