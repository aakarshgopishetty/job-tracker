import mongoose from 'mongoose';
export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true } // bcrypt hash, never plain text
}, { timestamps: true }));

export const Application = mongoose.model('Application', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 100 },
  role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 100 },
  status: { type: String, enum: STATUSES, default: 'Applied' },
  appliedOn: { type: Date, default: Date.now },
  notes: { type: String, maxlength: 1000, default: '' }
}, { timestamps: true }));
