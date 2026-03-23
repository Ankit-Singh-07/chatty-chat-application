import { connectDB } from './src/lib/db.js';
import User from './src/models/user.model.js';
import Message from './src/models/message.model.js';

const testMongoDB = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await connectDB();
    
    console.log('✅ MongoDB Connected Successfully!');
    
    // Test User operations
    console.log('\n📊 Testing User operations...');
    const userCount = await User.countDocuments();
    console.log(`Total users: ${userCount}`);
    
    // Test creating a test user
    const testUser = new User({
      fullName: 'MongoDB Test User',
      email: 'mongotest@example.com',
      password: 'test123'
    });
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: 'mongotest@example.com' });
    if (!existingUser) {
      await testUser.save();
      console.log('✅ Test user created successfully');
    } else {
      console.log('ℹ️  Test user already exists');
    }
    
    // Test Message operations
    console.log('\n📊 Testing Message operations...');
    const messageCount = await Message.countDocuments();
    console.log(`Total messages: ${messageCount}`);
    
    // Test database collections
    console.log('\n📋 Available collections:');
    const collections = await User.db.listCollections().toArray();
    collections.forEach(col => {
      console.log(`- ${col.name}`);
    });
    
    console.log('\n🎉 All MongoDB operations successful!');
    console.log('✅ Database is ready for your chat application');
    
  } catch (error) {
    console.error('❌ MongoDB test failed:', error.message);
  } finally {
    process.exit(0);
  }
};

testMongoDB();
