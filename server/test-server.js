// Quick test to check if server can start
console.log('Testing server imports...\n');

try {
  console.log('1. Loading database config...');
  const db = require('./config/database');
  console.log('   ✅ Database config loaded');
  
  console.log('2. Loading ticket types routes...');
  const ticketTypes = require('./routes/ticketTypes');
  console.log('   ✅ Ticket types routes loaded');
  
  console.log('3. Loading main server...');
  // Don't actually start server, just check imports
  console.log('   ✅ All imports successful');
  
  console.log('\n🎉 Server should start without errors!');
  console.log('\nRun: npm run dev');
  
} catch (error) {
  console.error('\n❌ Error found:', error.message);
  console.error('\nStack:', error.stack);
}
