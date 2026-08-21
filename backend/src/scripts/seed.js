import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const usersToSeed = [
  {
    name: 'Admin Officer',
    email: 'admin@godsign.gov.in',
    password: 'password123', // Will be hashed via pre-save hook
    role: 'admin',
    department: 'none',
  },
  {
    name: 'Ravi Kumar',
    email: 'police@godsign.gov.in',
    password: 'password123',
    role: 'operator',
    department: 'police',
  },
  {
    name: 'Dr. Sunita Sharma',
    email: 'health@godsign.gov.in',
    password: 'password123',
    role: 'operator',
    department: 'health',
  },
  {
    name: 'Rajesh Patel',
    email: 'revenue@godsign.gov.in',
    password: 'password123',
    role: 'operator',
    department: 'revenue',
  },
  {
    name: 'Vikram Singh',
    email: 'transport@godsign.gov.in',
    password: 'password123',
    role: 'operator',
    department: 'transport',
  },
  {
    name: 'Aarav Mehta',
    email: 'citizen@godsign.gov.in',
    password: 'password123',
    role: 'citizen',
    department: 'none',
  },
];

const seedDB = async () => {
  try {
    // Connect to database using configuration uri or fallback
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/godsign';
    console.log(`Connecting to database for seeding: ${uri}`);
    await mongoose.connect(uri);

    // Delete existing users
    await User.deleteMany();
    console.log('Cleared existing users from database.');

    // Seed new users
    // Using User.create rather than insertMany so that the pre-save hook (bcrypt hashing) fires!
    for (const u of usersToSeed) {
      await User.create(u);
    }
    
    console.log('Successfully seeded database with development users:');
    usersToSeed.forEach(u => {
      console.log(` - ${u.email} (Role: ${u.role}, Dept: ${u.department})`);
    });

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Error during database seed: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
