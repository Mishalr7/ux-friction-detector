import mongoose from 'mongoose';

const frictionReportSchema = new mongoose.Schema({
  websiteId: { type: String, required: true, index: true },
  generatedAt: { type: Date, default: Date.now },
  timeRangeStart: { type: Date, required: true },
  timeRangeEnd: { type: Date, required: true },
  totalInteractions: { type: Number, default: 0 },
  uxHealthScore: { type: Number, min: 0, max: 100 },
  rageClicks: [{
    x: Number,
    y: Number,
    count: Number,
    pageUrl: String,
    elementTag: String,
  }],
  deadClicks: [{
    x: Number,
    y: Number,
    count: Number,
    pageUrl: String,
    elementTag: String,
    elementText: String,
  }],
  scrollAbandonment: [{
    pageUrl: String,
    avgScrollDepth: Number,
    sessions: Number,
  }],
  highInteractionZones: [{
    x: Number,
    y: Number,
    count: Number,
    pageUrl: String,
  }],
  alerts: [{
    type: { type: String },
    message: String,
    severity: String,
    elementSelector: String,
    count: Number,
  }],
});

frictionReportSchema.index({ websiteId: 1, generatedAt: -1 });

export default mongoose.model('FrictionReport', frictionReportSchema);
