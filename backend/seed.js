import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Election from './models/Election.js';
import Candidate from './models/Candidate.js';
import VoterRegistration from './models/VoterRegistration.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');

    // Clear existing collections
    await User.deleteMany({});
    await Election.deleteMany({});
    await Candidate.deleteMany({});
    await VoterRegistration.deleteMany({});
    console.log('Cleared existing data');

    // Create test users
    const testUsers = [
      // Voters
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        password: 'voter123',
        role: 'voter',
        constituency: 'Mumbai Central',
        verified: true,
      },
      {
        name: 'Priya Singh',
        email: 'priya@example.com',
        password: 'voter456',
        role: 'voter',
        constituency: 'Delhi South',
        verified: true,
      },
      {
        name: 'Vikram Patel',
        email: 'vikram@example.com',
        password: 'voter789',
        role: 'voter',
        constituency: 'Mumbai Central',
        verified: true,
      },
      // BLOs for different constituencies
      {
        name: 'Anil Sharma',
        email: 'anil.blo@gov.in',
        password: 'blo123',
        role: 'blo',
        constituency: 'Delhi North',
        verified: true,
      },
      {
        name: 'Ramesh Gupta',
        email: 'ramesh.blo@gov.in',
        password: 'blo456',
        role: 'blo',
        constituency: 'Mumbai Central',
        verified: true,
      },
      {
        name: 'Neha Verma',
        email: 'neha.blo@gov.in',
        password: 'blo789',
        role: 'blo',
        constituency: 'Delhi South',
        verified: true,
      },
      // Admin
      {
        name: 'Admin User',
        email: 'admin@eci.gov.in',
        password: 'admin123',
        role: 'admin',
        constituency: 'National',
        verified: true,
      },
    ];

    const createdUsers = [];
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`Created ${createdUsers.length} test users`);

    // Create test election
    const adminUser = createdUsers.find(u => u.role === 'admin');
    const election = await Election.create({
      title: 'General Elections 2026',
      description: 'National General Election',
      status: 'active',
      startTime: new Date(),
      endTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      constituencies: ['Mumbai Central', 'Delhi North', 'Delhi South'],
      createdBy: adminUser._id,
    });
    console.log('Created test election');

    // Create test candidates
    const candidates = [
      {
        name: 'Candidate A',
        party: 'Party A',
        symbol: 'Lotus',
        constituency: 'Mumbai Central',
        electionId: election._id,
      },
      {
        name: 'Candidate B',
        party: 'Party B',
        symbol: 'Tiger',
        constituency: 'Mumbai Central',
        electionId: election._id,
      },
      {
        name: 'Candidate C',
        party: 'Party C',
        symbol: 'Arrow',
        constituency: 'Delhi North',
        electionId: election._id,
      },
      {
        name: 'Candidate D',
        party: 'Party D',
        symbol: 'Hammer',
        constituency: 'Delhi North',
        electionId: election._id,
      },
    ];

    await Candidate.insertMany(candidates);
    console.log('Created test candidates');

    // Create pending voter registrations for BLO to review
    const pendingRegistrations = [
      // Delhi North BLO (Anil Sharma) - 5 requests
      {
        name: 'Suresh Kumar',
        email: 'suresh@example.com',
        constituency: 'Delhi North',
        status: 'pending',
        documentType: 'Aadhar Card',
        submittedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      },
      {
        name: 'Anita Devi',
        email: 'anita@example.com',
        constituency: 'Delhi North',
        status: 'pending',
        documentType: 'Voter ID',
        submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        name: 'Rajesh Patel',
        email: 'rajesh.patel@example.com',
        constituency: 'Delhi North',
        status: 'pending',
        documentType: 'Passport',
        submittedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      },
      {
        name: 'Meera Singh',
        email: 'meera@example.com',
        constituency: 'Delhi North',
        status: 'pending',
        documentType: 'Aadhar Card',
        submittedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      },
      {
        name: 'Deepak Kumar',
        email: 'deepak@example.com',
        constituency: 'Delhi North',
        status: 'pending',
        documentType: 'Driving License',
        submittedAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      },
      // Mumbai Central BLO (Ramesh Gupta) - 4 requests
      {
        name: 'Arjun Desai',
        email: 'arjun@example.com',
        constituency: 'Mumbai Central',
        status: 'pending',
        documentType: 'Aadhar Card',
        submittedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha@example.com',
        constituency: 'Mumbai Central',
        status: 'pending',
        documentType: 'Pan Card',
        submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      },
      {
        name: 'Mohan Nair',
        email: 'mohan@example.com',
        constituency: 'Mumbai Central',
        status: 'pending',
        documentType: 'Voter ID',
        submittedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
      },
      {
        name: 'Kavya Prasad',
        email: 'kavya@example.com',
        constituency: 'Mumbai Central',
        status: 'pending',
        documentType: 'Aadhar Card',
        submittedAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
      },
      // Delhi South BLO (Neha Verma) - 3 requests
      {
        name: 'Sanjay Kapoor',
        email: 'sanjay@example.com',
        constituency: 'Delhi South',
        status: 'pending',
        documentType: 'Passport',
        submittedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      },
      {
        name: 'Riya Chopra',
        email: 'riya@example.com',
        constituency: 'Delhi South',
        status: 'pending',
        documentType: 'Driving License',
        submittedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      },
      {
        name: 'Amit Malik',
        email: 'amit@example.com',
        constituency: 'Delhi South',
        status: 'pending',
        documentType: 'Aadhar Card',
        submittedAt: new Date(Date.now() - 50 * 60 * 1000), // 50 minutes ago
      },
    ];

    await VoterRegistration.insertMany(pendingRegistrations);
    console.log(`Created ${pendingRegistrations.length} pending voter registration requests`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nTest Credentials:');
    console.log('Voter: rajesh@example.com / voter123');
    console.log('BLO: anil.blo@gov.in / blo123 (Can see 5 pending verifications)');
    console.log('Admin: admin@eci.gov.in / admin123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
