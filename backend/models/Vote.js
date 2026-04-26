import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema(
  {
    voterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: false },
    electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
    constituency: { type: String, required: true },
    encryptedVoteData: { type: String, required: true },
    voteHash: { type: String, required: true, unique: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound index to prevent duplicate votes per voter per election
voteSchema.index({ voterId: 1, electionId: 1 }, { unique: true });

export default mongoose.model('Vote', voteSchema);
