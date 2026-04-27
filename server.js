// import packages
const dotenv = require('dotenv'); // to can use a file for environment variables
const app = require('./app'); // import the express app

dotenv.config({ path: `./config.env` });

// start a server
const port = process.env.port || 3000;
app.listen(port, () => {
  console.log(`App running on port ${port}`);
});
