const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const cors = require('cors');

const app = express();
const port = 3030;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Import Mongoose models
const Reviews = require('./review');
const Dealerships = require('./dealership');

// Load JSON data
const reviews_data = JSON.parse(
  fs.readFileSync('./data/reviews.json', 'utf8')
);

const dealerships_data = JSON.parse(
  fs.readFileSync('./data/dealerships.json', 'utf8')
);
// Connect to MongoDB and initialize data
async function initializeDatabase() {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://mongo_db:27017/';

    await mongoose.connect(mongoURI, {
        dbName: 'dealershipsDB'
    });

    console.log('Connected to MongoDB successfully');

    // Initialize reviews
    await Reviews.deleteMany({});
    await Reviews.insertMany(reviews_data['reviews']);

    // Initialize dealerships
    await Dealerships.deleteMany({});
    await Dealerships.insertMany(
      dealerships_data['dealerships']
    );

    console.log('Database initialized successfully');

  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

// Home endpoint
app.get('/', async (req, res) => {
  res.send('Welcome to the Mongoose API');
});

// 1. Fetch all reviews
app.get('/fetchReviews', async (req, res) => {
  try {
    const documents = await Reviews.find({});
    res.json(documents);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching reviews'
    });
  }
});

// 2. Fetch reviews for a particular dealership
app.get('/fetchReviews/dealer/:id', async (req, res) => {
  try {
    const dealerId = Number(req.params.id);

    if (!Number.isInteger(dealerId)) {
      return res.status(400).json({
        error: 'Invalid dealership ID'
      });
    }

    const documents = await Reviews.find({
      dealership: dealerId
    });

    res.json(documents);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching reviews by dealer'
    });
  }
});

// 3. Fetch all dealerships
app.get('/fetchDealers', async (req, res) => {
  try {
    const dealerships = await Dealerships.find({});
    res.json(dealerships);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching dealerships'
    });
  }
});

// 4. Fetch dealerships by state
app.get('/fetchDealers/:state', async (req, res) => {
  try {
    const state = req.params.state;

    // Escape special regex characters
    const escapedState = state.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const dealerships = await Dealerships.find({
      state: new RegExp(`^${escapedState}$`, 'i')
    });

    res.json(dealerships);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching dealerships by state'
    });
  }
});

// 5. Fetch dealership by ID
app.get('/fetchDealer/:id', async (req, res) => {
  try {
    const dealerId = Number(req.params.id);

    if (!Number.isInteger(dealerId)) {
      return res.status(400).json({
        error: 'Invalid dealership ID'
      });
    }

    const dealership = await Dealerships.findOne({
      id: dealerId
    });

    if (!dealership) {
      return res.status(404).json({
        message: 'Dealer not found'
      });
    }

    res.json(dealership);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching dealer by ID'
    });
  }
});

// 6. Insert a new review
app.post('/insert_review', async (req, res) => {
  try {
    let data = req.body;

    // Support JSON strings as well as JSON objects
    if (typeof data === 'string') {
      data = JSON.parse(data);
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res.status(400).json({
        error: 'Invalid review data'
      });
    }

    // Get the review with the highest ID
    const latestReview = await Reviews.findOne()
      .sort({ id: -1 });

    const new_id = latestReview ? Number(latestReview.id) + 1 : 1;

    // Create new review
    const review = new Reviews({
      id: new_id,
      name: data.name,
      dealership: data.dealership,
      review: data.review,
      purchase: data.purchase,
      purchase_date: data.purchase_date,
      car_make: data.car_make,
      car_model: data.car_model,
      car_year: data.car_year
    });

    // Save review to MongoDB
    const savedReview = await review.save();

    res.status(201).json(savedReview);

  } catch (error) {
    console.error('Error inserting review:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: error.message
      });
    }

    res.status(500).json({
      error: 'Error inserting review'
    });
  }
});

// Start Express server after database initialization
async function startServer() {
  try {
    await initializeDatabase();

    app.listen(port, () => {
      console.log(
        `Server is running on http://localhost:${port}`
      );
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
