const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();
const cookieParser = require('cookie-parser');
const passport = require('passport'); 
const authRoutes = require('./routes/authRoutes');
const { requireAuth, checkUser } = require('./middleware/authMiddleware');

const cors = require('cors');

//app.use(
  //cors({
    //origin: [
      //'http://localhost:7000',
      //'https://blocmeet.vercel.app',
    //],
    //credentials: true,
 // })
//);

// Initialize passport strategies
require('./config/passport');

const app = express();

// ===============================
// Middleware
// ===============================
app.use(express.json());         // MUST be before routes
app.use(cookieParser());
app.use(passport.initialize());
app.use(express.static('public'));

// Middleware to check logged-in user for all routes
app.use(checkUser);

// ===============================
// Routes
// ===============================
app.use('/auth', authRoutes);   // Auth routes (signup/login/social)

// Root route
app.get('/', (req, res) => res.json({ message: 'Welcome to BlocMeet API!' }));

// Protected route example
app.get('/blocmeet', requireAuth, (req, res) => 
  res.json({ message: 'This is a protected route' })
);

// Optional test route
app.post('/test', (req, res) => {
  console.log('Request body:', req.body);
  res.json({ received: req.body });
});

// ===============================
// Database connection
// ===============================


mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(7000, () => console.log('Server running on port 7000')))
  .catch(err => console.error('MongoDB connection error:', err));


  const session = require('express-session');

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());
