const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected for seeding...');
    const existing = await User.findOne({ username: 'admin' });
    if (existing) { console.log('Admin user already exists'); }
    else { await User.create({ username: 'admin', password: 'admin123', role: 'admin' }); console.log('Admin user created: admin / admin123'); }
    const existingUser = await User.findOne({ username: 'salesofficer' });
    if (existingUser) { console.log('Sales officer already exists'); }
    else { await User.create({ username: 'salesofficer', password: 'sales123', role: 'user' }); console.log('Sales officer created: salesofficer / sales123'); }
    process.exit(0);
  })
  .catch(err => { console.error('Seeding error:', err); process.exit(1); });
