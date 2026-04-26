import mongoose from 'mongoose';

const constituencyStatsSchema = new mongoose.Schema(
  {
    electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
    constituency: { type: String, required: true },
    totalVoters: { type: Number, default: 0 },
    votedCount: { type: Number, default: 0 },
    pendingVerification: { type: Number, default: 0 },
    verifiedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Compound index for unique stats per election and constituency
constituencyStatsSchema.index({ electionId: 1, constituency: 1 }, { unique: true });

export default mongoose.model('ConstituencyStats', constituencyStatsSchema);
