// import packages
const Tour = require('./../models/tourModel');
const APIFeatures = require('./../utils/apiFeatures');

// is used to call `getAllTours` endpoint with our configurations.
// we do that if there is an endpoint the client always call it with same config.
exports.aliasTopTours = (req, res, next) => {
  req.query.limit = '5';
  req.query.sort = '-ratingsAverage,price';
  req.query.fields = 'name,price,ratingsAverage,summary,difficulty';
  next();
};

exports.getAllTours = async (req, res) => {
  try {
    const allowedFilterFields = [
      'price',
      'ratingsAverage',
      'ratingsQuantity',
      'duration',
      'maxGroupSize',
      'difficulty'
    ];

    // build query
    const features = new APIFeatures(
      Tour.find(),
      req.query,
      allowedFilterFields
    )
      .filter()
      .sort()
      .limitFields()
      .paginate();

    // execute query
    const tours = await features.query;

    // send response
    res.status(200).json({
      status: 'success',
      results: tours.length,
      data: { tours }
    });
  } catch (err) {
    res.status(404).json({
      status: 'error',
      message: err.message
    });
  }
};

exports.getTourById = async (req, res) => {
  try {
    // get the tour
    const tour = await Tour.findById(req.params.id);

    // send a response
    res.status(200).json({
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

exports.createTour = async (req, res) => {
  try {
    // sent data out of schema are neglected
    const newTour = await Tour.create(req.body);

    res.status(201).json({
      status: 'success',
      data: { tour: newTour }
    });
  } catch (err) {
    res.status(400).json({
      status: 'error',
      data: err.message
    });
  }
};

exports.updateTourById = async (req, res) => {
  try {
    // get the tour and update it at same time
    const tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // return the new upated tour
      runValidators: true
    });

    // send the updated tour
    res.status(201).json({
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

exports.deleteTourById = async (req, res) => {
  try {
    // get the tour and delete it
    await Tour.findByIdAndDelete(req.params.id);

    // send a response
    res.status(204).send();
  } catch (err) {
    res.status(400).json({
      status: 'error',
      data: err.message
    });
  }
};

exports.getTourStats = async (req, res) => {
  try {
    const stats = await Tour.aggregate([
      {
        $match: { ratingsAverage: { $gte: 4.5 } }
      },
      {
        $group: {
          _id: { $toUpper: '$difficulty' },
          numTours: { $sum: 1 },
          numRatings: { $sum: '$ratingsQuantity' },
          avgRating: { $avg: '$ratingsAverage' },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      },
      {
        $sort: { avgPrice: 1 }
      }
    ]);

    // send response
    res.status(200).json({
      status: 'success',
      date: {
        stats
      }
    });
  } catch (err) {
    res.status(404).json({
      status: 'fail',
      message: err
    });
  }
};

exports.getMonthlyPlan = async (req, res) => {
  try {
    const plan = Tour.aggregate([
      {
        // breaks startDates array into multiple documents
        $unwind: '$startDates'
      },
      {
        // filter by year
        $match: {
          startDates: {
            $gte: new Date(`${req.params.year}-01-01`),
            $lte: new Date(`${req.params.year}-12-31`)
          }
        }
      },
      {
        // group by month
        $group: {
          _id: { $month: '$startDates' },
          numTourStarts: { $sum: 1 },
          tours: { $push: '$name' }
        }
      },
      {
        $addFields: { month: '$_id' }
      },
      {
        // omit the `_id`
        $project: { _id: 0 }
      },
      {
        $sort: { numTourStarts: -1 }
      },
      {
        $limit: 12
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: { plan }
    });
  } catch (err) {
    res.status(404).json({
      status: 'error',
      message: err.message
    });
  }
};
