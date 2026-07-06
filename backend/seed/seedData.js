/**
 * Seed script - populates MongoDB Atlas with sample users, skills and requests
 * so the app can be explored immediately after setup.
 * Run with: npm run seed
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Skill = require('../models/Skill');
const Request = require('../models/Request');

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@skillswap.com',
    password: 'admin123',
    role: 'admin',
    bio: 'Platform administrator',
    college: 'SkillSwap HQ'
  },
  {
    name: 'Aditi Sharma',
    email: 'aditi@example.com',
    password: 'password123',
    college: 'NIT Rourkela',
    bio: 'Full-stack developer who loves teaching React.',
    skillsOffered: [{ name: 'React.js', category: 'Web Development', level: 'Advanced' }],
    skillsWanted: [{ name: 'UI/UX Design', category: 'UI/UX', level: 'Beginner' }]
  },
  {
    name: 'Debasish Nayak',
    email: 'debasish@example.com',
    password: 'password123',
    college: 'CSE, Odisha',
    bio: 'Cybersecurity enthusiast, into SOC and detection engineering.',
    skillsOffered: [{ name: 'Cybersecurity Fundamentals', category: 'Cybersecurity', level: 'Advanced' }],
    skillsWanted: [{ name: 'UI/UX Design', category: 'UI/UX', level: 'Beginner' }]
  },
  {
    name: 'Riya Patel',
    email: 'riya@example.com',
    password: 'password123',
    college: 'IIT Gandhinagar',
    bio: 'Designer who wants to learn to code.',
    skillsOffered: [{ name: 'UI/UX Design', category: 'UI/UX', level: 'Expert' }],
    skillsWanted: [{ name: 'React.js', category: 'Web Development', level: 'Beginner' }]
  },
  {
    name: 'Karan Mehta',
    email: 'karan@example.com',
    password: 'password123',
    college: 'BITS Pilani',
    bio: 'Data science learner, plays guitar in free time.',
    skillsOffered: [{ name: 'Guitar', category: 'Music', level: 'Intermediate' }],
    skillsWanted: [{ name: 'Data Science', category: 'Data Science', level: 'Beginner' }]
  }
];

const sampleSkills = [
  { name: 'React.js', category: 'Web Development' },
  { name: 'UI/UX Design', category: 'UI/UX' },
  { name: 'Cybersecurity Fundamentals', category: 'Cybersecurity' },
  { name: 'Data Science', category: 'Data Science' },
  { name: 'Guitar', category: 'Music' },
  { name: 'Public Speaking', category: 'Public Speaking' }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Promise.all([User.deleteMany({}), Skill.deleteMany({}), Request.deleteMany({})]);
    console.log('Cleared existing users, skills, and requests');

    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
    }
    console.log(`Seeded ${createdUsers.length} users`);

    await Skill.insertMany(sampleSkills);
    console.log(`Seeded ${sampleSkills.length} master skills`);

    // Create one sample pending request between two non-admin users
    const [, aditi, debasish] = createdUsers;
    await Request.create({
      sender: debasish._id,
      receiver: aditi._id,
      skillOffered: 'Cybersecurity Fundamentals',
      skillRequested: 'React.js',
      message: 'Hi! Would love to trade cybersecurity lessons for React tutoring.'
    });
    console.log('Seeded 1 sample request');

    console.log('\nSample login credentials:');
    console.log('  Admin:  admin@skillswap.com / admin123');
    console.log('  User:   aditi@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
