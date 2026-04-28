// Vercel Serverless Entry Point
// Wraps the Express app as a serverless function
require('dotenv').config();
const app = require('../server/app');

module.exports = app;
