const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const eventSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  source: {
    type: Schema.Types.ObjectId,
    ref: 'Source',
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
  },
  location: {
    type: String,
    default: 'Non précisé',
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    index: true,
  },
  domain: {
    type: String,
    required: [true, 'Domain is required'],
    index: true,
  },
  sourceUrl: {
    type: String,
    required: [true, 'Source URL is required'],
  },
  fingerprint: {
    type: String,
    unique: true,
  },
}, { timestamps: true });

eventSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Event', eventSchema);
