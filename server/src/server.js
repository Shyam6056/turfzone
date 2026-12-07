require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const apiRoutes = require('./routes/apiRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT || 5001);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : '*',
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/', (_req, res) => {
  res.json({ name: 'TurfZone API', health: '/api/health' });
});

app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  connectDB().then(() => {
    const server = app.listen(PORT, (err) => {
      if (err) {
        console.error(`Failed to start TurfZone server on port ${PORT}:`, err.message);
        process.exit(1);
      }
      console.log(`TurfZone server running on http://localhost:${server.address().port}`);
    });
  });
}

module.exports = app;
