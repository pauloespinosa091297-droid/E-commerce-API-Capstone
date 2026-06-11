// DEPENDENCIES
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// ROUTES
const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");

// ENVIRONMENT SETUP
require('dotenv').config();

// SERVER SETUP
const app = express();

mongoose.connect(process.env.MONGODB_STRING);

let db = mongoose.connection;

db.on('error', console.error.bind(console, 'connection error'));
db.once('open', () => console.log('Now connected to MongoDB Atlas'));

const corsOption = {
	origin: ["http://localhost:8000", "http://localhost:5173", "http://zuitt-bootcamp-prod-599-9408-peralta.s3-website.us-east-1.amazonaws.com", "http://zuitt-bootcamp-prod-599-9469-espinosa.s3-website.us-east-1.amazonaws.com"],
	// methods: ['GET', 'POST'],
	// allowedHeaders: ['Content-Type', 'Authorization'],
	credentials: true,
	optionsSuccessStatus: 200
}

// MIDDLEWARES
app.use(express.json());
app.use(cors(corsOption));

app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);


// SERVER LISTENING
// if(require.main === module) {
// 	// http:localhost:4000
// 	app.listen(process.env.PORT || 3000, () => console.log(`API is now online on port ${process.env.PORT || 3000}`)); 
// };

module.exports = {app, mongoose};