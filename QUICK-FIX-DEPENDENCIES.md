# 🔧 Quick Fix: Missing Dependencies

## Error: Cannot find module 'qrcode'

આ error આવે છે કારણ કે QR code generation માટે જરૂરી package install નથી થયું.

### ✅ **Solution:**

```bash
# Go to server directory
cd server

# Install missing QR code package
npm install qrcode

# Restart server
npm run dev
```

### 🔍 **Why This Happens:**
- QR code tickets feature requires `qrcode` package
- Package might not be in package.json or failed to install
- This package generates QR codes for digital tickets

### ✅ **Verification:**
After installing, you should see:
```bash
✅ Server running on port 5000
✅ QR code generation available
✅ Booking system with digital tickets working
```

### 📋 **Other Missing Dependencies:**

If you encounter other module errors, install them:

```bash
# For email functionality
cd server && npm install nodemailer

# For image processing
cd server && npm install multer cloudinary

# For AI chatbot
# First install Ollama: https://ollama.ai
ollama pull llama3.2:3b

# For maps integration (optional)
# Add API keys to .env file
```

### 🚀 **Complete Dependency Check:**

```bash
# Install all server dependencies
cd server
npm install

# Install all client dependencies  
cd ../client
npm install

# Install root dependencies
cd ..
npm install
```

### 📞 **Still Having Issues?**

1. **Delete node_modules and reinstall:**
   ```bash
   cd server
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Check package.json:**
   Make sure `qrcode` is listed in dependencies

3. **Check Node.js version:**
   ```bash
   node --version  # Should be v16 or higher
   ```

4. **Check npm version:**
   ```bash
   npm --version   # Should be latest
   ```

હવે તમારું server properly start થશે અને QR code tickets કામ કરશે! 🎫✨