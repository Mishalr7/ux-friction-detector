import mongoose from 'mongoose';

const websiteSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: { type: String, required: true },
  apiKey: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Website', websiteSchema);
