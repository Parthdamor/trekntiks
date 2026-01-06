# 🚀 TrekNTiks - Deployment Guide

## Production Deployment Options

---

## Option 1: Vercel (Frontend) + Railway (Backend)

### 🎨 Frontend Deployment (Vercel)

#### Step 1: Prepare Frontend
```bash
cd client
npm run build
```

#### Step 2: Deploy to Vercel
1. Go to https://vercel.com
2. Sign up / Login
3. Click "New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Create React App
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

6. Add Environment Variables:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app/api
   ```

7. Click "Deploy"

#### Step 3: Get Frontend URL
- Your app will be live at: `https://your-app.vercel.app`

---

### 🔧 Backend Deployment (Railway)

#### Step 1: Prepare Backend
1. Create `Procfile` in root:
   ```
   web: cd server && npm start
   ```

2. Update `server/package.json`:
   ```json
   {
     "scripts": {
       "start": "node index.js"
     }
   }
   ```

#### Step 2: Deploy to Railway
1. Go to https://railway.app
2. Sign up / Login with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your repository

#### Step 3: Add PostgreSQL Database
1. In Railway project, click "New"
2. Select "Database" → "PostgreSQL"
3. Database will be created automatically

#### Step 4: Configure Environment Variables
Click on your service → Variables:
```env
DB_HOST=${{Postgres.PGHOST}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
PORT=5000
NODE_ENV=production
JWT_SECRET=your-production-secret-key-change-this
CLIENT_URL=https://your-app.vercel.app
```

#### Step 5: Run Migrations
1. In Railway, go to your service
2. Click "Settings" → "Deploy"
3. Add custom start command:
   ```bash
   cd server && node migrations/run-ticket-types-migration.js && node index.js
   ```

#### Step 6: Get Backend URL
- Your API will be live at: `https://your-app.railway.app`

---

## Option 2: Heroku (Full Stack)

### Step 1: Install Heroku CLI
```bash
npm install -g heroku
heroku login
```

### Step 2: Create Heroku App
```bash
heroku create trekntiks-app
```

### Step 3: Add PostgreSQL
```bash
heroku addons:create heroku-postgresql:hobby-dev
```

### Step 4: Configure Environment
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
heroku config:set CLIENT_URL=https://trekntiks-app.herokuapp.com
```

### Step 5: Create Procfile
```
web: cd server && npm start
```

### Step 6: Deploy
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Step 7: Run Migrations
```bash
heroku run node server/migrations/run-ticket-types-migration.js
```

### Step 8: Open App
```bash
heroku open
```

---

## Option 3: DigitalOcean (VPS)

### Step 1: Create Droplet
1. Go to https://digitalocean.com
2. Create new Droplet
3. Choose Ubuntu 20.04 LTS
4. Select plan ($5/month minimum)
5. Add SSH key
6. Create Droplet

### Step 2: Connect to Server
```bash
ssh root@your-droplet-ip
```

### Step 3: Install Dependencies
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | bash -
apt install -y nodejs

# Install PostgreSQL
apt install -y postgresql postgresql-contrib

# Install Nginx
apt install -y nginx

# Install PM2
npm install -g pm2
```

### Step 4: Setup PostgreSQL
```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE trekntiks;
CREATE USER trekntiks_user WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE trekntiks TO trekntiks_user;
\q
```

### Step 5: Clone and Setup Application
```bash
# Clone repository
cd /var/www
git clone <your-repo-url> trekntiks
cd trekntiks

# Install dependencies
npm run install-all

# Create .env file
nano .env
```

Add production environment variables:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=trekntiks
DB_USER=trekntiks_user
DB_PASSWORD=your-password
PORT=5000
NODE_ENV=production
JWT_SECRET=your-production-secret
CLIENT_URL=http://your-domain.com
```

### Step 6: Build Frontend
```bash
cd client
npm run build
cd ..
```

### Step 7: Setup Nginx
```bash
nano /etc/nginx/sites-available/trekntiks
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /var/www/trekntiks/client/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/trekntiks /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 8: Start Application with PM2
```bash
cd /var/www/trekntiks/server
pm2 start index.js --name trekntiks-api
pm2 startup
pm2 save
```

### Step 9: Setup SSL (Optional but Recommended)
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

---

## Option 4: Netlify (Frontend) + Render (Backend)

### Frontend on Netlify

1. Go to https://netlify.com
2. Connect GitHub repository
3. Configure:
   - **Base directory**: `client`
   - **Build command**: `npm run build`
   - **Publish directory**: `client/build`
4. Add environment variables
5. Deploy

### Backend on Render

1. Go to https://render.com
2. Create new Web Service
3. Connect GitHub repository
4. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
5. Add PostgreSQL database
6. Add environment variables
7. Deploy

---

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Set NODE_ENV=production
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Setup database backups
- [ ] Configure firewall rules
- [ ] Use environment variables for secrets
- [ ] Enable security headers
- [ ] Setup monitoring and logging

---

## 🔧 Post-Deployment Configuration

### Update Frontend API URL
In `client/src/services/api.js`:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
```

### Update CORS in Backend
In `server/index.js`:
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
```

### Database Migrations
```bash
# Run migrations on production database
node server/migrations/run-ticket-types-migration.js
```

---

## 📊 Monitoring

### Setup Monitoring Tools

1. **Application Monitoring**
   - Use PM2 monitoring
   - Setup error tracking (Sentry)
   - Configure logging

2. **Database Monitoring**
   - Monitor query performance
   - Setup automated backups
   - Track database size

3. **Server Monitoring**
   - CPU and memory usage
   - Disk space
   - Network traffic

---

## 🔄 Continuous Deployment

### GitHub Actions (Example)

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to production
        run: |
          # Your deployment commands here
```

---

## 🆘 Troubleshooting Production Issues

### Issue: Application Not Starting
```bash
# Check logs
pm2 logs trekntiks-api

# Check server status
pm2 status

# Restart application
pm2 restart trekntiks-api
```

### Issue: Database Connection Failed
```bash
# Check PostgreSQL status
systemctl status postgresql

# Test connection
psql -U trekntiks_user -d trekntiks -h localhost
```

### Issue: 502 Bad Gateway
```bash
# Check Nginx logs
tail -f /var/log/nginx/error.log

# Check if backend is running
curl http://localhost:5000/api/health
```

---

## 📈 Performance Optimization

1. **Enable Gzip Compression**
2. **Setup CDN for static assets**
3. **Optimize database queries**
4. **Enable caching**
5. **Minify frontend assets**
6. **Use connection pooling**

---

## 🎯 Deployment Checklist

- [ ] Code tested locally
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Frontend built successfully
- [ ] Backend API accessible
- [ ] CORS configured correctly
- [ ] SSL certificate installed
- [ ] Domain configured
- [ ] Monitoring setup
- [ ] Backups configured
- [ ] Error tracking enabled
- [ ] Performance optimized

---

## 📞 Support

For deployment issues:
- Email: trekntiks@gmail.com
- Phone: +91 9428594280

---

**Deployment Time:** 1-3 hours
**Difficulty:** Intermediate
**Cost:** $5-50/month depending on platform
