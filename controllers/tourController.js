// import packages
const fs = require('fs'); // interact with file systems

// load tours
const toursPath = `${__dirname}/../data/tours-simple.json`;
const tours = JSON.parse(fs.readFileSync(toursPath, `utf8`));

// check id exists
exports.checkID = (req, res, next, val) => {
  if (tours.findIndex(i => i.id === Number(req.params.id)) === -1) {
    return res.status(400).json({
      status: 'error',
      message: 'please insert a valid id'
    });
  }

  next();
};

// check body
exports.checkBody = (req, res, next) => {
  if (!req.body.name || !req.body.price) {
    return res.status(400).json({
      status: 'error',
      message: 'missing name or price'
    });
  }

  next();
};

exports.getAllTours = (req, res) => {
  res.status(200).json({
    status: 'success',
    results: tours.length,
    data: { tours }
  });
};

exports.getTourById = (req, res) => {
  try {
    // catch the requested tour
    const tour = tours.find(i => i.id === Number(req.params.id));

    // send a response
    res.status(200).json({
      status: 'success',
      data: { tour }
    });
  } catch (err) {
    res.status(400).json({
      status: 'error',
      message: err.message
    });
  }
};

exports.createTour = (req, res) => {
  // create a new tour based on incoming data
  // setting id is not ideal, in DB it happens automatically
  const newId = tours.at(-1).id + 1;
  // eslint-disable-next-line node/no-unsupported-features/es-syntax
  const newTour = { id: newId, ...req.body };

  // save the new tour
  tours.push(newTour);
  // eslint-disable-next-line no-unused-vars
  fs.writeFile(toursPath, JSON.stringify(tours), err => {
    res.status(201).json({
      status: 'success',
      data: { tour: newTour }
    });
  });
};

exports.updateTourById = (req, res) => {
  try {
    // catch the requested tour
    const tour = tours.find(i => i.id === Number(req.params.id));

    // update data
    Object.keys(req.body).forEach(key => {
      // update with neglect non-exist keys
      if (key in tour) tour[key] = req.body[key];
    });

    // send the updated tour
    res.status(201).json({
      status: 'success',
      data: { tour }
    });
  } catch (err) {
    res.status(404).json({
      status: 'error',
      message: err.message
    });
  }
};

exports.deleteTourById = (req, res) => {
  try {
    // catch the requested tour
    const tourIndex = tours.findIndex(i => i.id === Number(req.params.id));

    // delete
    tours.splice(tourIndex, 1);

    // send a response
    res.status(204).send();
  } catch (err) {
    res.status(400).json({
      status: 'error',
      data: err.message
    });
  }
};
