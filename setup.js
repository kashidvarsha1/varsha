const mongoose = require('mongoose');

// Test database connection
async function testDatabase() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/mitram', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Database connection successful');
    
    // Check if collections exist or create them
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📊 Existing collections:', collections.map(c => c.name));
    
    await mongoose.connection.close();
    console.log('✅ Database test completed');
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
  }
}

testDatabase();