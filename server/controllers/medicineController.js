const Medicine = require('../models/Medicine');
const asyncHandler = require('../middleware/asyncHandler');

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

// "2026-12-17" (or a full ISO string) -> Date at midnight UTC, or null
const toDate = (value) => {
  if (typeof value !== 'string') return null;
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const d = new Date(`${day}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Every query is scoped to the logged-in user, so users only ever see their own medicines
const findOwned = async (req, res) => {
  const med = await Medicine.findOne({ _id: req.params.id, user: req.user._id });
  if (!med) fail(res, 404, 'Medicine not found');
  return med;
};

// GET /api/medicines?date=&from=&to=&status=&search=
exports.listMedicines = asyncHandler(async (req, res) => {
  const { date, from, to, status, search } = req.query;
  const query = { user: req.user._id };

  if (date) {
    const d = toDate(date);
    if (!d) fail(res, 400, 'date must look like 2026-12-17');
    query.date = d;
  } else if (from || to) {
    query.date = {};
    if (from && toDate(from)) query.date.$gte = toDate(from);
    if (to && toDate(to)) query.date.$lte = toDate(to);
  }
  if (status && ['Pending', 'Taken'].includes(status)) query.status = status;
  if (search) query.medicineName = new RegExp(escapeRegex(String(search).slice(0, 60)), 'i');

  const medicines = await Medicine.find(query).sort({ date: 1, time: 1 });
  res.json(medicines);
});

// GET /api/medicines/stats?days=30&to=2026-12-17  -> per-day totals for adherence charts
exports.getStats = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 90);
  const to = toDate(req.query.to) || toDate(new Date().toISOString());
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (days - 1));

  const meds = await Medicine.find({ user: req.user._id, date: { $gte: from, $lte: to } }).select('date status');

  // Count total and taken doses per day
  const perDay = {};
  meds.forEach((m) => {
    const day = m.date.toISOString().slice(0, 10);
    perDay[day] = perDay[day] || { date: day, total: 0, taken: 0 };
    perDay[day].total += 1;
    if (m.status === 'Taken') perDay[day].taken += 1;
  });
  res.json(Object.values(perDay).sort((a, b) => a.date.localeCompare(b.date)));
});

// GET /api/medicines/:id
exports.getMedicine = asyncHandler(async (req, res) => {
  res.json(await findOwned(req, res));
});

// POST /api/medicines  (optional repeatDays creates one entry per day)
exports.createMedicine = asyncHandler(async (req, res) => {
  const { medicineName, dosage, date, time, notes, repeatDays } = req.body;
  const start = toDate(date);
  if (!start) fail(res, 400, 'Date is required (for example 2026-12-17)');

  const count = Math.min(Math.max(parseInt(repeatDays, 10) || 1, 1), 30);
  const docs = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    docs.push({ user: req.user._id, medicineName, dosage, date: d, time, notes });
  }
  const created = await Medicine.create(docs);
  res.status(201).json({ count: created.length, medicines: created });
});

// PUT /api/medicines/:id
exports.updateMedicine = asyncHandler(async (req, res) => {
  const med = await findOwned(req, res);
  ['medicineName', 'dosage', 'time', 'notes', 'status'].forEach((key) => {
    if (req.body[key] !== undefined) med[key] = req.body[key];
  });
  if (req.body.date !== undefined) {
    const d = toDate(req.body.date);
    if (!d) fail(res, 400, 'Date must look like 2026-12-17');
    med.date = d;
  }
  if (med.isModified('status')) med.takenAt = med.status === 'Taken' ? new Date() : null;
  await med.save();
  res.json(med);
});

// PATCH /api/medicines/:id/status  { status: "Taken" | "Pending" }
exports.setStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['Pending', 'Taken'].includes(status)) fail(res, 400, 'Status must be Pending or Taken');
  const med = await findOwned(req, res);
  med.status = status;
  med.takenAt = status === 'Taken' ? new Date() : null;
  await med.save();
  res.json(med);
});

// DELETE /api/medicines/:id
exports.deleteMedicine = asyncHandler(async (req, res) => {
  const med = await findOwned(req, res);
  await med.deleteOne();
  res.json({ message: 'Medicine deleted', id: req.params.id });
});
