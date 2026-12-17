const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    medicineName: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
      minlength: [2, 'Medicine name must be at least 2 characters'],
      maxlength: [60, 'Medicine name must be 60 characters or fewer'],
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required (for example "1 tablet" or "5 ml")'],
      trim: true,
      maxlength: [40, 'Dosage must be 40 characters or fewer'],
    },
    // Stored as midnight UTC of the chosen calendar day
    date: { type: Date, required: [true, 'Date is required'] },
    // 24-hour "HH:MM"
    time: {
      type: String,
      required: [true, 'Time is required'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must look like 08:30'],
    },
    notes: { type: String, trim: true, maxlength: [200, 'Notes must be 200 characters or fewer'], default: '' },
    status: { type: String, enum: { values: ['Pending', 'Taken'], message: 'Status must be Pending or Taken' }, default: 'Pending' },
    takenAt: { type: Date, default: null },
  },
  { timestamps: true }
);

medicineSchema.index({ user: 1, date: 1, time: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);
