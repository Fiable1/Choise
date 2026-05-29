const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log('MongoDB connected for seeding...');
  if (!await User.findOne({ username: 'admin' })) { await User.create({ username: 'admin', password: 'admin123', role: 'admin' }); console.log('Admin created: admin / admin123'); }
  if (!await User.findOne({ username: 'hr' })) { await User.create({ username: 'hr', password: 'hr123', role: 'user' }); console.log('HR user created: hr / hr123'); }
  process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
