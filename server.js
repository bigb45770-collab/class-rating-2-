const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

// MongoDB connection string (use Render environment variable)
const uri = process.env.MONGODB_URI || "mongodb+srv://<username>:<password>@cluster0.abcd.mongodb.net/ratingsDB?retryWrites=true&w=majority";

// Create MongoClient
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

let ratingsCollection;

// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    const db = client.db("ratingsDB");       // Database name
    ratingsCollection = db.collection("ratings"); // Collection name
    console.log("✅ Connected to MongoDB!");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}

// Submit rating
app.post("/submit", async (req, res) => {
  try {
    const newRating = req.body;
    await ratingsCollection.insertOne(newRating);
    res.json({ message: "Rating saved successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving rating." });
  }
});

// Get all ratings
app.get("/ratings", async (req, res) => {
  try {
    const ratings = await ratingsCollection.find({}).toArray();
    res.json(ratings);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

// Start server after DB connection
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});