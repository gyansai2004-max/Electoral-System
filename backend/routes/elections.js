import express from 'express';
import Election from '../models/Election.js';
import Candidate from '../models/Candidate.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all elections (public)
router.get('/', async (req, res) => {
  try {
    const elections = await Election.find().sort({ startTime: -1 });
    res.json({ success: true, elections });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get active election for voter's constituency
router.get('/active/:constituency', async (req, res) => {
  try {
    const { constituency } = req.params;
    const election = await Election.findOne({
      status: 'active',
      constituencies: constituency,
    });
    res.json({ success: true, election });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create election (admin only)
router.post('/', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { title, description, startTime, endTime, constituencies } = req.body;

    const election = new Election({
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      constituencies,
      createdBy: req.user._id,
    });

    await election.save();

    // Create constituency stats for each constituency
    for (const constituency of constituencies) {
      await ConstituencyStats.create({
        electionId: election._id,
        constituency,
        totalVoters: 0,
        votedCount: 0,
        pendingVerification: 0,
        verifiedCount: 0,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Election created successfully',
      election,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get candidates for election and constituency
router.get('/:electionId/candidates/:constituency', async (req, res) => {
  try {
    const { electionId, constituency } = req.params;
    const candidates = await Candidate.find({
      electionId,
      constituency,
    });
    res.json({ success: true, candidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add candidate (admin only)
router.post('/:electionId/candidates', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { electionId } = req.params;
    const { name, party, symbol, constituency, photoUrl, bio } = req.body;

    const candidate = new Candidate({
      electionId,
      name,
      party,
      symbol,
      constituency,
      photoUrl,
      bio,
    });

    await candidate.save();

    res.status(201).json({
      success: true,
      message: 'Candidate added successfully',
      candidate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
