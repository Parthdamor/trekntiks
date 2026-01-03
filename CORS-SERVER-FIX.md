# CORS and Server Connection Fix

## Problem
The frontend is getting CORS errors when trying to connect to the backend server:
- `Access to XMLHttpRequest at 'http://localhost:5000/api/auth/login' from origin 'http://localhost:3000' has been blocked by CORS policy`
- `429 (Too Many Requests)` errors

## Root Causes
1. **Server not running** - The backend server isn't started
2. **Rate limiting too strict** - Development requests hitting rate limits
3. **CORS configuration** - Needs to be more permissive for development

## Fixes Applied

### 1. **Enhanced CORS Configuration**
```javascript
// More permissive CORS for development
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));
```

### 2. **Relaxed Rate Limiting for Development**
```javascript
// Higher limits for development
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // 1000 requests for dev
  message: 'Too many requests from this IP, please try again later.'
});
```

### 3. **Added Server Status Check**
Created `server/check-server.js` to verify if server is running:
```bash
cd server
npm run check
```

## How to Fix the Issue

### Step 1: Start the Backend Server
```bash
# Option 1: Manual start
cd server
npm install
npm run dev

# Option 2: Use batch file (Windows)
# Double-click start-server.bat

# Option 3: Check if server is running
cd server
npm run check
```

### Step 2: Start the Frontend Client
```bash
# Option 1: Manual start
cd client
npm install
npm start

# Option 2: Use batch file (Windows)
# Double-click start-client.bat
```

### Step 3: Verify Connection
1. **Check server health**: Visit http://localhost:5000/api/health
2. **Check frontend**: Visit http://localhost:3000
3. **Check browser console**: Should see no CORS errors

## Expected Server Output
When server starts correctly, you should see:
```
🚀 Server running on port 5000
📊 Environment: development
✅ Connected to PostgreSQL database
```

## Expected Frontend Behavior
- No CORS errors in browser console
- Login/register should work
- API calls should succeed
- Events should load properly

## Troubleshooting

### If Server Won't Start:
1. **Check Node.js**: Ensure Node.js is installed
2. **Check dependencies**: Run `npm install` in server folder
3. **Check database**: Ensure PostgreSQL is running
4. **Check ports**: Ensure port 5000 is not in use

### If CORS Errors Persist:
1. **Clear browser cache**: Hard refresh (Ctrl+F5)
2. **Check server logs**: Look for CORS-related errors
3. **Verify URLs**: Ensure frontend is calling http://localhost:5000
4. **Check environment**: Verify NODE_ENV is set to 'development'

### If Rate Limit Errors (429):
1. **Wait 15 minutes**: Rate limit will reset
2. **Restart server**: Clears rate limit counters
3. **Check requests**: Reduce frequency of API calls

## Files Modified
- `server/index.js` - Enhanced CORS and rate limiting
- `server/package.json` - Added check script
- `server/check-server.js` - New server status checker
- `start-server.bat` - Windows server startup script
- `start-client.bat` - Windows client startup script

## Quick Start Commands

### Windows:
```cmd
# Start server
start-server.bat

# Start client (in new terminal)
start-client.bat
```

### Linux/Mac:
```bash
# Terminal 1 - Server
cd server && npm run dev

# Terminal 2 - Client
cd client && npm start
```

After following these steps, the CORS errors should be resolved and you should be able to test the event creation and UI refresh functionality.