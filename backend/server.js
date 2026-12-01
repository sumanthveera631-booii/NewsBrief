require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const connectDB = require('./config/db');

// Import pipeline functions BEFORE they are used
const { scheduleDailyScrape, ensureInitialScrape } = require('./cron/pipeline');

// Initialize Express app
const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Passport Config
require('./config/passport');

const allowedOrigins = new Set(
  [
    process.env.CLIENT_URL ? process.env.CLIENT_URL.trim().replace(/\/+$/, '') : null,
    process.env.NODE_ENV !== 'production' ? 'http://localhost:5173' : null,
    process.env.NODE_ENV !== 'production' ? 'http://127.0.0.1:5173' : null
  ].filter(Boolean)
);

// Middleware — must be set up BEFORE routes
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ''))) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session Middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret_key',
  resave: false,
  saveUninitialized: false,
  proxy: true,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}));

// Passport Middleware
app.use(passport.initialize());
app.use(passport.session());

// Google Search Console Ownership Verification
app.get('/google70567990dee853ac.html', (req, res) => {
  res.type('text/html');
  res.send('google-site-verification: google70567990dee853ac.html');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/user', require('./routes/user'));
app.use('/api/revision', require('./routes/revision'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/admin', require('./routes/test'));
app.use('/api/cron', require('./routes/cron'));

// Connect to MongoDB and start server once ready
connectDB()
  .then(() => {
    console.log('MongoDB connected successfully.');
    scheduleDailyScrape();

    app.listen(PORT, async () => {
      console.log(`Server listening on port ${PORT}`);
      try {
        await ensureInitialScrape();
      } catch (startupError) {
        console.error('[STARTUP ERROR] Initial scrape check failed:', startupError);
      }
    });
  })
  .catch((err) => {
    console.error('[DB CONNECTION ERROR] Failed to connect to MongoDB:', err);
    process.exit(1);
  });
