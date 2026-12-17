const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, createdAt: u.createdAt });

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) fail(res, 400, 'Name, email and password are required');
  if (await User.findOne({ email: String(email).toLowerCase() })) fail(res, 409, 'That email is already registered');
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) fail(res, 400, 'Email and password are required');
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) fail(res, 401, 'Incorrect email or password');
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// PUT /api/auth/me  (change name and/or password)
exports.updateMe = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name !== undefined) user.name = name;
  if (newPassword) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) fail(res, 401, 'Current password is incorrect');
    user.password = newPassword;
  }
  await user.save();
  res.json({ user: publicUser(user) });
});
