const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected for seeding...');
    
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('Admin user already exists');
    } else {
      await User.create({ username: 'admin', password: 'admin123', role: 'admin' });
      console.log('Admin user created: username=admin, password=admin123');
    }

    const existingUser = await User.findOne({ username: 'user' });
    if (existingUser) {
      console.log('Regular user already exists');
    } else {
      await User.create({ username: 'user', password: 'user123', role: 'user' });
      console.log('Regular user created: username=user, password=user123');
    }

    process.exit(0);
  })
  .catch(err => {
    console.error('Seeding error:', err);
    process.exit(1);
  });
