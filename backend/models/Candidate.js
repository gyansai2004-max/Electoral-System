import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    party: { type: String, required: true },
    symbol: { type: String, required: true },
    constituency: { type: String, required: true },
    electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
    photoUrl: { type: String },
    bio: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Candidate', candidateSchema);
