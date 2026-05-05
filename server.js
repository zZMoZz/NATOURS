// import packages
const mongoose = require('mongoose');
const dotenv = require('dotenv'); // to can use a file for env

// handle uncaught errors anywhere in the app
process.on('uncaughtException', err => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  // shutdown, because the app maybe i a broken state, so continuing is dangerous
  process.exit(1);
});

dotenv.config({ path: `./config.env` });
const app = require('./app'); // import the express app

// connect to db
const DB = process.env.DATABASE.replace(
  '<db_password>',
  process.env.DATABASE_PASSWORD
);

mongoose.connect(DB, {
  useNewUrlParser: true,
  useCreateIndex: true,
  useFindAndModify: true
});

// start a server
const port = process.env.port || 3000;
const server = app.listen(port, () => {
  console.log(`App running on port ${port}`);
});

// handle unhandled Promise errors anywhere in the app
// A Promise that failed (reject) without .catch()
process.on('unhandledRejection', err => {
  console.log('UNHANDLED REJECTION! 💥 Shutting down...');
  console.log(err.name, err.message);

  // stop accepting new requests and finish existing requests
  server.close(() => {
    process.exit(1); // shutdown the app
  });
});
