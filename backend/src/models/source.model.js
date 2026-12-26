const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SourceSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Source name is required'],
    trim: true,
  },
  url: {
    type: String,
    required: [true, 'Source URL is required'],
    trim: true,
  },
  domain: {
    type: String,
    required: true,
    index: true,
    trim: true,
    lowercase: true,
  },
  country: {
    type: String,
    required: true,
    index: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['news', 'blog', 'ecommerce', 'government', 'other'],
    default: 'other',
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  lastScrapedAt: {
    type: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model('Source', SourceSchema);