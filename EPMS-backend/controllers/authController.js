const jwt = require('jsonwebtoken');
const User = require('../models/User');
const generateToken = (user) => jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
const login = async (req, res) => { try { const { username, password } = req.body; const user = await User.findOne({ username }); if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Invalid credentials' }); res.json({ token: generateToken(user), username: user.username, role: user.role, userId: user._id }); } catch (e) { res.status(500).json({ message: 'Server error' }); } };
const register = async (req, res) => { try { const { username, password, role } = req.body; if (await User.findOne({ username })) return res.status(400).json({ message: 'User exists' }); const user = await User.create({ username, password, role: role || 'user' }); res.status(201).json({ token: generateToken(user), username: user.username, role: user.role, userId: user._id }); } catch (e) { res.status(500).json({ message: 'Server error' }); } };
module.exports = { login, register };
