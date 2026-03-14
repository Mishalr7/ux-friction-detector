import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  websiteId: { type: String, required: true, index: true },
  sessionId: { type: String, required: true, index: true },
  eventType: { type: String, required: true, enum: ['click', 'scroll', 'mousemove'] },
  x: { type: Number },
  y: { type: Number },
  scrollDepth: { type: Number },
  pageUrl: { type: String, required: true },
  elementTag: { type: String },
  elementId: { type: String },
  elementClass: { type: String },
  elementText: { type: String },
  isInteractive: { type: Boolean },
  timestamp: { type: Date, default: Date.now, index: true },
});

eventSchema.index({ websiteId: 1, timestamp: -1 });
eventSchema.index({ websiteId: 1, sessionId: 1, eventType: 1 });

export default mongoose.model('Event', eventSchema);
