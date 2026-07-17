require('dotenv').config();
const express = require('express');
const cors = require('cors');

const mongoose = require('mongoose');
const webhookRoutes = require('./src/routes/webhook');
const authRoutes = require('./src/routes/auth');
const githubRoutes = require('./src/routes/github');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-reviewer')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/github', githubRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI Code Reviewer API is running' });
});

app.post('/api/review', (req, res) => {
  const { code } = req.body;
  
  // Simulate AI Processing delay
  setTimeout(() => {
    // Generate a smart mock response based on the input code
    let optimizedCode = code;
    
    // Simple regex replacements for the mock to make it look like the AI actually read the code
    if (code.includes('var ')) {
      optimizedCode = optimizedCode.replace(/var /g, 'const ');
      optimizedCode = `// AI Optimization: Replaced outdated 'var' with block-scoped 'const'\n${optimizedCode}`;
    } else if (code.includes('for(') || code.includes('for (')) {
      optimizedCode = `// AI Optimization: Consider using array methods like .map() or .reduce() for cleaner functional syntax.\n${optimizedCode}`;
    } else {
      optimizedCode = `// AI Analysis: Code structure looks solid. \n// Recommendation: Ensure all edge cases and null values are handled.\n${optimizedCode}`;
    }

    res.json({ optimizedCode });
  }, 2000); // 2 second delay to simulate AI thinking
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
