# AWS Deployment - Blank Page Fix

## समस्या (Problem)
AWS S3 me client build upload karne ke baad blank page aa raha hai.

---

## 🔧 Solutions / समाधान

### Solution 1: Build Configuration Fix

#### Step 1: Update `client/package.json`
Add `homepage` field:

```json
{
  "name": "eventhub-client",
  "version": "1.0.0",
  "private": true,
  "homepage": ".",
  ...
}
```

**Kyu?** React by default `/` se assets load karta hai. AWS S3 me relative path chahiye.

---

### Solution 2: Router Configuration Fix

#### Update `client/src/index.js`
BrowserRouter ko HashRouter se replace karo (temporary fix):

```javascript
import { HashRouter } from 'react-router-dom';

root.render(
  <React.StrictMode>
    <HashRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </QueryClientProvider>
    </HashRouter>
  </React.StrictMode>
);
```

**Ya phir** BrowserRouter ke saath `basename` use karo:

```javascript
import { BrowserRouter } from 'react-router-dom';

root.render(
  <React.StrictMode>
    <BrowserRouter basename={process.env.PUBLIC_URL}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

---

### Solution 3: Environment Variables

#### Create `client/.env.production`
```env
REACT_APP_API_URL=https://your-backend-api-url.com
PUBLIC_URL=.
```

**Important**: Backend API URL production ka hona chahiye!

---

### Solution 4: Build Process

#### Correct Build Commands:
```bash
cd client
npm run build
```

**Check build folder:**
- `client/build/index.html` exist karna chahiye
- `client/build/static/` folder me JS/CSS files honi chahiye

---

### Solution 5: AWS S3 Configuration

#### S3 Bucket Settings:

1. **Static Website Hosting Enable karo:**
   - Index document: `index.html`
   - Error document: `index.html` (important for React Router!)

2. **Bucket Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/*"
    }
  ]
}
```

3. **CORS Configuration:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

---

### Solution 6: CloudFront Configuration (if using)

#### Error Pages Configuration:
- HTTP Error Code: `403`
- Response Page Path: `/index.html`
- HTTP Response Code: `200`

- HTTP Error Code: `404`
- Response Page Path: `/index.html`
- HTTP Response Code: `200`

**Kyu?** React Router ke liye sab routes ko index.html pe redirect karna padta hai.

---

## 🐛 Debugging Steps

### 1. Browser Console Check karo:
```
F12 → Console tab
```

**Common Errors:**
- `Failed to load resource` → Assets ka path galat hai
- `CORS error` → Backend CORS configuration issue
- `404 on refresh` → S3 error document set nahi hai
- Blank screen + no errors → JavaScript error, check console

### 2. Network Tab Check karo:
```
F12 → Network tab → Reload page
```

**Check:**
- `index.html` load ho raha hai?
- JS/CSS files load ho rahe hain?
- API calls fail to nahi ho rahe?

### 3. Build Files Check karo:
```bash
cd client/build
dir  # Windows
ls   # Linux/Mac
```

**Should see:**
- index.html
- static/js/main.*.js
- static/css/main.*.css
- favicon.ico
- manifest.json

---

## 🚀 Complete Deployment Steps

### Step 1: Fix Configuration
```bash
# Add homepage to package.json
cd client
# Edit package.json, add: "homepage": "."
```

### Step 2: Create Production Environment File
```bash
# Create client/.env.production
echo REACT_APP_API_URL=https://your-api-url.com > .env.production
echo PUBLIC_URL=. >> .env.production
```

### Step 3: Build
```bash
cd client
npm run build
```

### Step 4: Test Build Locally
```bash
# Install serve globally
npm install -g serve

# Serve build folder
cd client/build
serve -s .

# Open http://localhost:3000
# Check if app works
```

### Step 5: Upload to S3
```bash
# Using AWS CLI
aws s3 sync client/build/ s3://your-bucket-name/ --delete

# Or manually upload all files from client/build/ folder
```

### Step 6: Configure S3
- Enable Static Website Hosting
- Set index.html as index and error document
- Add bucket policy for public read
- Add CORS configuration

### Step 7: Test
- Open S3 website URL
- Check if homepage loads
- Navigate to different routes
- Refresh page on different routes (should not 404)

---

## 📋 Checklist

Before deploying, verify:

- [ ] `homepage: "."` added to package.json
- [ ] `.env.production` created with correct API URL
- [ ] Build successful (`npm run build`)
- [ ] Build folder has all files
- [ ] Tested build locally with `serve`
- [ ] S3 static website hosting enabled
- [ ] Error document set to `index.html`
- [ ] Bucket policy allows public read
- [ ] CORS configured
- [ ] All files uploaded to S3
- [ ] Tested on S3 URL

---

## 🔍 Common Issues & Fixes

### Issue 1: Blank Page, No Console Errors
**Fix**: Check if JavaScript is enabled, clear browser cache

### Issue 2: 404 on Page Refresh
**Fix**: Set S3 error document to `index.html`

### Issue 3: Assets Not Loading (404)
**Fix**: Add `"homepage": "."` to package.json and rebuild

### Issue 4: API Calls Failing
**Fix**: Update `.env.production` with correct backend URL

### Issue 5: CORS Errors
**Fix**: Configure backend CORS to allow S3/CloudFront origin

### Issue 6: White Screen with Console Errors
**Fix**: Check error message, usually missing environment variables

---

## 🎯 Quick Fix Script

Create `deploy-to-s3.bat`:

```batch
@echo off
echo Building React App...
cd client
call npm run build

echo.
echo Build complete! Files are in client/build/
echo.
echo Next steps:
echo 1. Upload all files from client/build/ to S3
echo 2. Make sure S3 static website hosting is enabled
echo 3. Set error document to index.html
echo 4. Test the S3 website URL
echo.
pause
```

---

## 📞 Still Having Issues?

### Check These:
1. Browser console for errors
2. Network tab for failed requests
3. S3 bucket permissions
4. CloudFront cache (if using)
5. Backend API is accessible from browser
6. Environment variables are correct

### Debug Commands:
```bash
# Check build output
cd client/build
cat index.html

# Check if API URL is correct
grep -r "REACT_APP_API_URL" client/build/static/js/

# Test API from browser
curl https://your-api-url.com/api/health
```

---

## ✅ Success Indicators

App is working when:
- ✅ Homepage loads without blank screen
- ✅ Navigation works (click links)
- ✅ Page refresh doesn't show 404
- ✅ API calls work (check network tab)
- ✅ Images/assets load properly
- ✅ No console errors

---

## 📚 Additional Resources

- [Create React App Deployment](https://create-react-app.dev/docs/deployment/)
- [AWS S3 Static Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- [React Router with S3](https://stackoverflow.com/questions/51218979/reactjs-app-in-s3-bucket-shows-404-error-on-page-refresh)
