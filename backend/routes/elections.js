import express from 'express';
import Election from '../models/Election.js';
import Candidate from '../models/Candidate.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import AuditLog from '../models/AuditLog.js';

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

    // Create AuditLog
    await AuditLog.create({
      action: 'Election Created',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'New election created',
        electionId: election._id,
        title,
      }),
    });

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

    // Create AuditLog
    await AuditLog.create({
      action: 'Candidate Added',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'New candidate added',
        electionId,
        candidateName: name,
        constituency,
      }),
    });

    res.status(201).json({
      success: true,
      message: 'Candidate added successfully',
      candidate,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update election (admin only)
router.patch('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const election = await Election.findByIdAndUpdate(id, updates, { new: true });
    if (!election) {
      return res.status(404).json({ success: false, message: 'Election not found' });
    }

    // Create AuditLog
    await AuditLog.create({
      action: 'Election Updated',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'Election updated',
        electionId: id,
        updates,
      }),
    });

    res.json({ success: true, message: 'Election updated successfully', election });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete election (admin only)
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const election = await Election.findById(id);
    if (!election) {
      return res.status(404).json({ success: false, message: 'Election not found' });
    }

    await Election.findByIdAndDelete(id);
    // Also delete associated candidates and stats
    await Candidate.deleteMany({ electionId: id });
    await ConstituencyStats.deleteMany({ electionId: id });

    // Create AuditLog
    await AuditLog.create({
      action: 'Election Deleted',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'Election and its data deleted',
        electionId: id,
        title: election.title,
      }),
    });

    res.json({ success: true, message: 'Election and associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete candidate (admin only)
router.delete('/candidates/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    await Candidate.findByIdAndDelete(id);

    // Create AuditLog
    await AuditLog.create({
      action: 'Candidate Deleted',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'Candidate deleted',
        candidateId: id,
        candidateName: candidate.name,
      }),
    });

    res.json({ success: true, message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update candidate (admin only)
router.patch('/candidates/:id', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const candidate = await Candidate.findByIdAndUpdate(id, updates, { new: true });
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    // Create AuditLog
    await AuditLog.create({
      action: 'Candidate Updated',
      userId: req.user._id,
      userName: req.user.name,
      role: 'admin',
      metadata: JSON.stringify({
        message: 'Candidate details updated',
        candidateId: id,
        candidateName: candidate.name,
        updates,
      }),
    });

    res.json({ success: true, message: 'Candidate updated successfully', candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
