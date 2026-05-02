// import packages
const mongoose = require('mongoose');
const dotenv = require('dotenv'); // to can use a file for environment variables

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
app.listen(port, () => {
  console.log(`App running on port ${port}`);
});
