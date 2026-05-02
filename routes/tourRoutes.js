// import packages
const express = require('express');
const tourController = require('./../controllers/tourController');

// creates a mini app inside our main app instead of writing all routes in `app.js`,
// we group related routes together, to organize code and split routes into files.
const router = express.Router();

// works only for routes that have an id param
// router.param('id', tourController.checkID);

router
  .route('/')
  .get(tourController.getAllTours)
  .post(tourController.createTour);

router
  .route('/top-5-cheap')
  .get(tourController.aliasTopTours, tourController.getAllTours);

router.route('tour-stats').get(tourController.getTourStats);
router.route('monthly-plan/:year').get(tourController.getMonthlyPlan);

router
  .route('/:id')
  .get(tourController.getTourById)
  .patch(tourController.updateTourById)
  .delete(tourController.deleteTourById);

module.exports = router;
