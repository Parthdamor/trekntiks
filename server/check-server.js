const http = require('http');

function checkServer() {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET',
    timeout: 5000
  };

  console.log('🔍 Checking server status...');

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      if (res.statusCode === 200) {
        console.log('✅ Server is running!');
        console.log('📊 Response:', JSON.parse(data));
      } else {
        console.log(`❌ Server responded with status: ${res.statusCode}`);
      }
    });
  });

  req.on('error', (err) => {
    console.log('❌ Server is not running or not accessible');
    console.log('Error:', err.message);
    console.log('\n💡 To start the server:');
    console.log('   cd server');
    console.log('   npm run dev');
  });

  req.on('timeout', () => {
    console.log('❌ Server request timed out');
    req.destroy();
  });

  req.end();
}

checkServer();