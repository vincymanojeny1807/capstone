// Creates a demo account with SAMPLE medicines so you can try the app instantly.
// Run:  npm run seed      Login: demo@example.com / Demo@123
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Medicine = require('./models/Medicine');

const DEMO = { name: 'Demo User', email: 'demo@example.com', password: 'Demo@123' };

const pad = (n) => String(n).padStart(2, '0');
const hhmm = (mins) => {
  const m = Math.min(Math.max(mins, 0), 23 * 60 + 59);
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};
const dayStr = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const asDate = (s) => new Date(`${s}T00:00:00.000Z`);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Medicine.deleteMany({ user: { $in: (await User.find({ email: DEMO.email }).select('_id')).map((u) => u._id) } });
  await User.deleteOne({ email: DEMO.email });
  const user = await User.create(DEMO);

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const docs = [];
  const add = (offset, time, medicineName, dosage, notes, status) =>
    docs.push({
      user: user._id,
      medicineName,
      dosage,
      notes,
      time,
      date: asDate(dayStr(offset)),
      status,
      takenAt: status === 'Taken' ? new Date() : null,
    });

  // Today: a mix of every reminder label
  add(0, hhmm(nowMin - 240), 'Vitamin C', '1 tablet', 'after breakfast', 'Taken');
  add(0, hhmm(nowMin - 120), 'Calcium', '1 tablet', 'with water', 'Pending'); // Missed
  add(0, hhmm(nowMin - 5), 'Multivitamin', '1 capsule', 'after food', 'Pending'); // Due now
  add(0, hhmm(nowMin + 90), 'Cough Syrup', '5 ml', '', 'Pending'); // Upcoming
  add(0, hhmm(nowMin + 240), 'Iron Tablet', '1 tablet', 'avoid tea for 1 hour', 'Pending');
  add(0, '21:30', 'Vitamin D', '1 capsule', 'at bedtime', 'Pending');

  // Past days with good (but not perfect) adherence so charts and streaks have data
  for (let i = 1; i <= 9; i += 1) {
    const skip = i === 4 || i === 7;
    add(-i, '08:00', 'Vitamin C', '1 tablet', 'after breakfast', i === 4 ? 'Pending' : 'Taken');
    add(-i, '14:00', 'Calcium', '1 tablet', 'with water', skip ? 'Pending' : 'Taken');
    add(-i, '21:30', 'Vitamin D', '1 capsule', 'at bedtime', 'Taken');
  }
  // Tomorrow
  add(1, '08:00', 'Vitamin C', '1 tablet', 'after breakfast', 'Pending');
  add(1, '21:30', 'Vitamin D', '1 capsule', 'at bedtime', 'Pending');

  await Medicine.create(docs);
  console.log(`Seeded demo user and ${docs.length} sample medicines.`);
  console.log(`Login: ${DEMO.email} / ${DEMO.password}`);
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
