# 🤝 Contributing to TrekNTiks

Thank you for considering contributing to TrekNTiks! We welcome contributions from everyone.

---

## 📋 Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [How Can I Contribute?](#how-can-i-contribute)
3. [Development Setup](#development-setup)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)

---

## 📜 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all.

### Our Standards

- Be respectful and inclusive
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

---

## 🎯 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)
- **Environment details** (OS, Node version, etc.)

**Example:**
```markdown
**Bug**: Ticket type not saving to database

**Steps to Reproduce:**
1. Login as admin
2. Create new event
3. Add VIP ticket type
4. Submit form

**Expected:** Ticket type should be saved
**Actual:** ticket_type_id is null in database

**Environment:**
- OS: Windows 10
- Node: v16.14.0
- Browser: Chrome 96
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. Include:

- **Clear title and description**
- **Use case** - Why is this enhancement useful?
- **Proposed solution**
- **Alternative solutions** considered
- **Mockups or examples** (if applicable)

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Test thoroughly**
5. **Submit a pull request**

---

## 🛠️ Development Setup

### 1. Fork and Clone

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/YOUR-USERNAME/trekntiks.git
cd trekntiks
```

### 2. Install Dependencies

```bash
npm run install-all
```

### 3. Setup Database

```bash
npm run setup-db
```

### 4. Configure Environment

```bash
copy .env.example .env
# Edit .env with your settings
```

### 5. Start Development

```bash
npm run dev
```

---

## 📝 Coding Standards

### JavaScript/React

- Use **ES6+ syntax**
- Use **functional components** with hooks
- Follow **React best practices**
- Use **meaningful variable names**
- Add **comments** for complex logic

**Good Example:**
```javascript
// Calculate total price including ticket type and processing fee
const calculateTotalPrice = (ticketType, quantity) => {
  const basePrice = ticketType?.price || event.price;
  const subtotal = basePrice * quantity;
  const processingFee = subtotal * 0.02;
  return subtotal + processingFee;
};
```

**Bad Example:**
```javascript
const calc = (t, q) => {
  const p = t?.price || e.price;
  return p * q * 1.02;
};
```

### File Structure

```
client/src/
├── components/
│   ├── ComponentName/
│   │   ├── ComponentName.js
│   │   └── ComponentName.css (if needed)
├── pages/
├── contexts/
├── services/
└── utils/
```

### Naming Conventions

- **Components**: PascalCase (`EventCard.js`)
- **Functions**: camelCase (`calculateTotal`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Files**: Match component name (`EventCard.js`)

### CSS/Styling

- Use **Tailwind CSS** utility classes
- Use **dark mode** classes: `dark:bg-gray-800`
- Keep custom CSS minimal
- Use **semantic class names**

```javascript
// Good
<div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">

// Avoid inline styles unless necessary
<div style={{ backgroundColor: '#fff' }}>
```

---

## 📦 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting)
- **refactor**: Code refactoring
- **test**: Adding tests
- **chore**: Maintenance tasks

### Examples

```bash
# Good commits
git commit -m "feat(tickets): add multiple ticket types support"
git commit -m "fix(booking): resolve ticket_type_id not saving"
git commit -m "docs(readme): update installation instructions"

# Bad commits
git commit -m "fixed stuff"
git commit -m "updates"
git commit -m "changes"
```

### Detailed Commit Example

```
feat(tickets): add VIP ticket type selection

- Add TicketTypeSelector component
- Update PaymentModal to accept selectedTicketType
- Modify booking API to save ticket_type_id
- Add ticket type validation in backend

Closes #123
```

---

## 🔄 Pull Request Process

### Before Submitting

1. **Test your changes**
   ```bash
   # Run the application
   npm run dev
   
   # Test all affected features
   # Check for console errors
   ```

2. **Check code quality**
   - No console.log statements (unless necessary)
   - No commented-out code
   - Proper error handling
   - Code is formatted consistently

3. **Update documentation**
   - Update README if needed
   - Add comments to complex code
   - Update API docs if endpoints changed

### Creating Pull Request

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub**
   - Go to original repository
   - Click "New Pull Request"
   - Select your branch
   - Fill in the template

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Added ticket type selector
- Updated payment modal
- Modified booking API

## Testing
- [ ] Tested locally
- [ ] All features work
- [ ] No console errors
- [ ] Responsive design checked

## Screenshots
(if applicable)

## Related Issues
Closes #123
```

### Review Process

1. **Automated checks** must pass
2. **Code review** by maintainers
3. **Requested changes** must be addressed
4. **Approval** from at least one maintainer
5. **Merge** by maintainers

---

## 🧪 Testing Guidelines

### Manual Testing

Before submitting PR, test:

1. **Feature works as expected**
2. **No breaking changes** to existing features
3. **Responsive design** (mobile, tablet, desktop)
4. **Dark mode** compatibility
5. **Error handling** works
6. **Loading states** display correctly

### Test Checklist

- [ ] Feature works in Chrome
- [ ] Feature works in Firefox
- [ ] Feature works in Safari
- [ ] Mobile responsive
- [ ] Dark mode works
- [ ] Error messages display
- [ ] Loading states work
- [ ] Database updates correctly

---

## 📚 Resources

### Documentation

- [React Documentation](https://reactjs.org/)
- [Node.js Documentation](https://nodejs.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/)

### Project Documentation

- [README.md](README.md) - Project overview
- [INSTALLATION.md](INSTALLATION.md) - Setup guide
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide

---

## 🎯 Good First Issues

Looking for where to start? Check issues labeled:
- `good first issue`
- `help wanted`
- `beginner-friendly`

---

## 💡 Feature Requests

Have an idea? We'd love to hear it!

1. Check if it already exists in issues
2. Create new issue with `enhancement` label
3. Describe the feature and use case
4. Wait for discussion and approval
5. Start working on it!

---

## 🐛 Bug Reports

Found a bug? Help us fix it!

1. Check if it's already reported
2. Create new issue with `bug` label
3. Provide detailed information
4. Include steps to reproduce
5. Add screenshots if helpful

---

## 📞 Questions?

- **Email**: trekntiks@gmail.com
- **GitHub Issues**: For technical questions
- **Discussions**: For general questions

---

## 🙏 Thank You!

Every contribution, no matter how small, is valuable and appreciated!

**Contributors:**
- Your name could be here! 🌟

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Happy Contributing!** 🎉
