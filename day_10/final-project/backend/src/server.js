require('dotenv').config();
const app = require('./app');
const { checkConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 5001;

async function startServer() {
  try {
    await checkConnection();
    console.log('MySQL database connection established.');
  } catch (err) {
    console.warn(
      'Warning: Could not connect to MySQL at startup. API endpoints requiring MySQL will return HTTP 503 until the database is running and configured.'
    );
    console.warn(`MySQL detail: ${err.code || err.message}`);
  }

  app.listen(PORT, () => {
    console.log(`Smart Facility API running on http://localhost:${PORT}`);
  });
}

startServer();
