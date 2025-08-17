const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const normalizeEmail = (email) => (email || '').trim().toLowerCase();
const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/**
 * POST /api/auth/register
 */
const registerUser = async (req, res) => {
  try {
    let { name, email, password } = req.body;
    name = (name || '').trim();
    email = normalizeEmail(email);

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password });
    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

/**
 * POST /api/auth/login
 */
const loginUser = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password || '', user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

/**
 * GET /api/auth/profile
 */
const getProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Fetch fresh copy to ensure latest data and exclude password
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { _id, name, email, university, address } = user;
    return res.json({ id: _id, name, email, university, address });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

/**
 * PUT /api/auth/profile
 */
const updateUserProfile = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const updates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body.email === 'string' && req.body.email.trim()) {
      const newEmail = normalizeEmail(req.body.email);
      if (!isValidEmail(newEmail)) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }
      // Ensure email uniqueness when changing email
      const emailOwner = await User.findOne({ email: newEmail });
      if (emailOwner && emailOwner._id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
      updates.email = newEmail;
    }
    if (typeof req.body.university === 'string') updates.university = req.body.university;
    if (typeof req.body.address === 'string') updates.address = req.body.address;

    if (typeof req.body.password === 'string' && req.body.password.length) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      // Will be hashed by userSchema.pre('save')
      user.password = req.body.password;
    }

    Object.assign(user, updates);
    const updated = await user.save();

    return res.json({
      id: updated._id,
      name: updated.name,
      email: updated.email,
      university: updated.university,
      address: updated.address,
      token: generateToken(updated._id),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

module.exports = { registerUser, loginUser, updateUserProfile, getProfile };

