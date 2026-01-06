# 🚀 AWS Deployment Guide - TrekNTiks

## Complete Step-by-Step Guide (Hindi + English)

---

## 📋 Prerequisites / पहले से तैयार रखें

- ✅ AWS Account
- ✅ S3 Bucket created
- ✅ Backend API deployed and running
- ✅ Node.js installed locally

---

## 🔧 Step 1: Configuration / कॉन्फ़िगरेशन

### 1.1 Update Backend API URL

**File**: `client/.env.production`

```env
# Replace with your actual backend URL
REACT_APP_API_URL=https://your-backend-url.com

# Examples:
# REACT_APP_API_URL=https://api.trekntiks.com
# REACT_APP_API_URL=http://your-ec2-ip:5000
# REACT_APP_API_URL=https://your-elastic-beanstalk-url.com
```

**Important**: Backend URL correct hona chahiye, warna API calls fail hongi!

---

## 🏗️ Step 2: Build Application / ऐप बनाएं

### Option A: Using Script (Recommended)
```bash
build-for-aws.bat
```

### Option B: Manual Build
```bash
cd client
npm install
npm run build
```

**Build successful hone par:**
- `client/build/` folder ban jayega
- Usme `index.html`, `static/` folder hoga

---

## ☁️ Step 3: AWS S3 Setup / S3 सेटअप

### 3.1 Create S3 Bucket (if not created)

1. AWS Console → S3
2. Click "Create bucket"
3. Bucket name: `trekntiks-app` (unique name)
4. Region: Choose nearest region
5. **Uncheck** "Block all public access"
6. Click "Create bucket"

### 3.2 Enable Static Website Hosting

1. Open your bucket
2. Go to **Properties** tab
3. Scroll to **Static website hosting**
4. Click **Edit**
5. Enable: **Static website hosting**
6. Index document: `index.html`
7. Error document: `index.html` ⚠️ **Important for React Router!**
8. Click **Save changes**
9. **Note down the website URL** (e.g., http://bucket-name.s3-website-region.amazonaws.com)

### 3.3 Set Bucket Policy

1. Go to **Permissions** tab
2. Scroll to **Bucket policy**
3. Click **Edit**
4. Copy content from `s3-bucket-policy.json`
5. **Replace** `YOUR-BUCKET-NAME` with your actual bucket name
6. Click **Save changes**

**Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

### 3.4 Configure CORS

1. Go to **Permissions** tab
2. Scroll to **Cross-origin resource sharing (CORS)**
3. Click **Edit**
4. Copy content from `s3-cors-config.json`
5. Click **Save changes**

**CORS Config:**
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": [],
    "MaxAgeSeconds": 3000
  }
]
```

---

## 📤 Step 4: Upload Files / फाइलें अपलोड करें

### Option A: Using AWS Console (Easy)

1. Open your S3 bucket
2. Click **Upload**
3. Click **Add files** and **Add folder**
4. Select **ALL files and folders** from `client/build/`
   - index.html
   - favicon.ico
   - manifest.json
   - static/ folder (with all contents)
   - All other files
5. Click **Upload**
6. Wait for upload to complete

### Option B: Using AWS CLI (Fast)

```bash
# Install AWS CLI first if not installed
# Then configure: aws configure

# Upload all files
aws s3 sync client/build/ s3://your-bucket-name/ --delete

# Make files public
aws s3 sync client/build/ s3://your-bucket-name/ --acl public-read
```

---

## 🧪 Step 5: Test Deployment / टेस्ट करें

### 5.1 Open S3 Website URL

1. Go to S3 bucket → **Properties** tab
2. Scroll to **Static website hosting**
3. Click on the **Bucket website endpoint** URL
4. App should load! 🎉

### 5.2 Test Checklist

- [ ] Homepage loads (not blank)
- [ ] Click on "Events" - page loads
- [ ] Click on any event - details page loads
- [ ] Refresh page - should NOT show 404
- [ ] Open browser console (F12) - no errors
- [ ] Try to login - API calls work
- [ ] Images load properly
- [ ] Dark mode toggle works

---

## 🐛 Troubleshooting / समस्या समाधान

### Problem 1: Blank White Page / खाली पेज

**Symptoms**: Page loads but shows nothing

**Solutions**:
1. Open browser console (F12)
2. Check for errors
3. Common fixes:
   - Clear browser cache (Ctrl + Shift + Delete)
   - Check if `homepage: "."` is in package.json
   - Rebuild: `npm run build`
   - Re-upload all files

### Problem 2: 404 on Page Refresh / रिफ्रेश पर 404

**Symptoms**: Works initially, but refresh shows 404

**Solution**:
- S3 Error document must be `index.html`
- Go to S3 → Properties → Static website hosting
- Set Error document: `index.html`

### Problem 3: Assets Not Loading / फाइलें लोड नहीं हो रही

**Symptoms**: Console shows 404 for JS/CSS files

**Solutions**:
1. Check `homepage: "."` in package.json
2. Rebuild application
3. Make sure all files from `build/static/` are uploaded
4. Check bucket policy allows public read

### Problem 4: API Calls Failing / API काम नहीं कर रहा

**Symptoms**: Can't login, events not loading

**Solutions**:
1. Check `.env.production` has correct API URL
2. Test API URL in browser: `https://your-api-url.com/api/health`
3. Check backend CORS allows S3 origin
4. Check backend is running
5. Rebuild after fixing .env.production

### Problem 5: Images Not Loading / इमेज नहीं दिख रहे

**Solutions**:
1. Check if images are in `client/public/` folder
2. Use correct path: `/image.png` not `./image.png`
3. Make sure images are uploaded to S3
4. Check bucket policy allows public read

---

## 🔍 Debug Commands / डिबग कमांड्स

### Check Build Output
```bash
cd client/build
dir  # Windows
ls   # Linux/Mac
```

Should see:
- index.html
- static/js/
- static/css/
- favicon.ico

### Test Build Locally
```bash
# Install serve
npm install -g serve

# Serve build folder
cd client/build
serve -s .

# Open http://localhost:3000
```

### Check API URL in Build
```bash
# Windows
findstr /s "REACT_APP_API_URL" client\build\static\js\*.js

# Linux/Mac
grep -r "REACT_APP_API_URL" client/build/static/js/
```

### Test API from Browser
```bash
# Open browser console and run:
fetch('https://your-api-url.com/api/health')
  .then(r => r.json())
  .then(console.log)
```

---

## 🎯 Backend CORS Configuration

Your backend must allow S3 origin!

**File**: `server/index.js`

```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://your-bucket-name.s3-website-region.amazonaws.com',
    'https://your-cloudfront-url.cloudfront.net'
  ],
  credentials: true
}));
```

---

## 🚀 Optional: CloudFront Setup (CDN)

For better performance and HTTPS:

### 1. Create CloudFront Distribution

1. AWS Console → CloudFront
2. Click "Create Distribution"
3. Origin Domain: Select your S3 bucket
4. Origin Path: Leave empty
5. Viewer Protocol Policy: Redirect HTTP to HTTPS
6. Allowed HTTP Methods: GET, HEAD, OPTIONS
7. Cache Policy: CachingOptimized
8. Click "Create Distribution"

### 2. Configure Error Pages

1. Open your distribution
2. Go to **Error Pages** tab
3. Click **Create Custom Error Response**
4. Add these two:

**Error 1:**
- HTTP Error Code: 403
- Customize Error Response: Yes
- Response Page Path: `/index.html`
- HTTP Response Code: 200

**Error 2:**
- HTTP Error Code: 404
- Customize Error Response: Yes
- Response Page Path: `/index.html`
- HTTP Response Code: 200

### 3. Update Backend CORS

Add CloudFront URL to allowed origins:
```javascript
origin: [
  'http://localhost:3000',
  'http://your-bucket.s3-website.amazonaws.com',
  'https://your-distribution-id.cloudfront.net'
]
```

---

## 📊 Deployment Checklist

Before going live:

### Configuration
- [ ] `.env.production` has correct API URL
- [ ] `homepage: "."` in package.json
- [ ] Backend CORS allows S3/CloudFront origin

### Build
- [ ] `npm run build` successful
- [ ] No build errors
- [ ] Build folder has all files
- [ ] Tested build locally with `serve`

### S3 Setup
- [ ] Bucket created
- [ ] Static website hosting enabled
- [ ] Index document: `index.html`
- [ ] Error document: `index.html`
- [ ] Bucket policy allows public read
- [ ] CORS configured
- [ ] All files uploaded

### Testing
- [ ] Homepage loads
- [ ] Navigation works
- [ ] Page refresh works (no 404)
- [ ] API calls work
- [ ] Login/Register works
- [ ] Images load
- [ ] No console errors

### Optional (CloudFront)
- [ ] Distribution created
- [ ] Error pages configured
- [ ] HTTPS working
- [ ] Backend CORS updated

---

## 🎉 Success!

Your app is now live on AWS! 🚀

**S3 URL**: http://your-bucket.s3-website-region.amazonaws.com
**CloudFront URL** (if configured): https://your-distribution.cloudfront.net

---

## 📞 Need Help?

### Common Issues:
1. **Blank page** → Check console, rebuild with correct config
2. **404 on refresh** → Set error document to index.html
3. **API not working** → Check .env.production and backend CORS
4. **Assets 404** → Check homepage in package.json

### Files to Check:
- `client/package.json` → homepage field
- `client/.env.production` → API URL
- `client/src/index.js` → basename prop
- `server/index.js` → CORS configuration

---

## 📚 Additional Resources

- [AWS S3 Static Website](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
- [CloudFront Setup](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GettingStarted.html)
- [React Deployment](https://create-react-app.dev/docs/deployment/)

---

**Last Updated**: January 6, 2026
**Status**: Ready for Deployment ✅
