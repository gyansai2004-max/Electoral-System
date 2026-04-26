import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import VoterRegistration from '../models/VoterRegistration.js';
import Election from '../models/Election.js';
import ConstituencyStats from '../models/ConstituencyStats.js';
import { authMiddleware } from '../middleware/auth.js';
import AuditLog from '../models/AuditLog.js';

const router = express.Router();

// Register new voter
router.post('/register', async (req, res) => {
  try {
    let { name, email, password, constituency } = req.body;
    
    // Normalize constituency (e.g., Delhi-North -> Delhi North)
    if (constituency) {
      constituency = constituency.replace(/-/g, ' ');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create new voter user
    const user = new User({
      name,
      email,
      password,
      role: 'voter',
      constituency,
      verified: false,
    });

    await user.save();

    await VoterRegistration.create({
      name,
      email,
      constituency,
      status: 'pending',
      documentType: 'pending',
      userId: user._id,
    });

    // Update ConstituencyStats for active elections
    const activeElections = await Election.find({ status: 'active', constituencies: constituency });
    for (const el of activeElections) {
      await ConstituencyStats.findOneAndUpdate(
        { electionId: el._id, constituency },
        { $inc: { totalVoters: 1, pendingVerification: 1 } },
        { upsert: true }
      );
    }

    // Create AuditLog
    await AuditLog.create({
      action: 'User Registration',
      userId: user._id,
      userName: user.name,
      role: 'voter',
      metadata: JSON.stringify({
        message: 'New voter registered successfully',
        constituency,
      }),
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Pending verification by BLO.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    let { email, password, constituency } = req.body;
    console.log('Login attempt:', email);

    // Normalize constituency if provided
    if (constituency) {
      constituency = constituency.replace(/-/g, ' ');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    console.log('User found:', user.email, 'Now checking password');
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password valid:', isPasswordValid);
    if (!isPasswordValid) {
      console.log('Password invalid for user:', email);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // For BLO users, validate and set constituency
    let userConstituency = user.constituency;
    if (user.role === 'blo') {
      if (!constituency) {
        return res.status(400).json({ success: false, message: 'Constituency is required for BLO login' });
      }
      // Verify the BLO is assigning to a valid constituency
      const validConstituencies = ['Delhi North', 'Mumbai Central', 'Delhi South'];
      if (!validConstituencies.includes(constituency)) {
        return res.status(400).json({ success: false, message: 'Invalid constituency selected' });
      }
      userConstituency = constituency;
    }

    const token = jwt.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        constituency: userConstituency,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified,
        constituency: userConstituency,
        hasVoted: user.hasVoted,
        voterId: user.voterId,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified,
        constituency: user.constituency,
        hasVoted: user.hasVoted,
        voterId: user.voterId,
        phone: user.phone,
        aadhaarLast4: user.aadhaarLast4,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
