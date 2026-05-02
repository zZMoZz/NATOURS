// import packages
const mongoose = require('mongoose');
const slugify = require('slugify');
// const validator = require('validator');

// define the structure of our data before saving it into DB or after retreiving it.
// it tells: fields, datatypes, and rules.
// Mongodb doesn't require strict structure, but we want to define a strict structure.
const tourSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A tour must have a name'],
      unique: [true, 'A tour must be unique'],
      trim: true,
      maxlength: [40, 'A tour name must be less than 40 chars'],
      minlength: [10, 'A tour name must be less than 10 chars']
      // validate: [validator.isAlpha, 'Tour name must only contain characters']
    },
    slug: String,
    duration: {
      type: Number,
      required: [true, 'A tour must have a duration']
    },
    maxGroupSize: {
      type: Number,
      required: [true, 'A tour must have a group size']
    },
    difficulty: {
      type: String,
      required: [true, 'A tour must have a difficulty'],
      enum: {
        value: ['easy', 'medium', 'difficult'],
        message: 'Difficulty is either: easy, medium, difficult'
      }
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, 'Rating must be above 1.0'],
      max: [5, 'Rating must be below 5.0']
    },
    ratingsQuantity: {
      type: Number,
      default: 0
    },
    price: {
      type: Number,
      required: [true, 'A tour must have a price']
    },
    priceDiscount: {
      type: Number,
      // custom validator
      validate: {
        validator: function(val) {
          // this points to the current document [only for creating new docs]
          return val < this.price;
        },
        // ({VALUE}) is coming value, this is mongodb features
        message: 'Discount price ({VALUE}) should be below regular price'
      }
    },
    summary: {
      type: String,
      required: [true, 'A tour must have a description'],
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    imageCover: {
      type: String,
      required: [true, 'A tour must have a cover image']
    },
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now(),
      select: false // will not exported to JSON
    },
    startDates: [Date],
    secretTour: {
      type: Boolean,
      default: false
    }
  },
  {
    // include virtual fields when converting these docs
    toJSON: { virtuals: true }, // used when sending API responses
    toObject: { virtuals: true } // used when working inside our backend
  }
);

// create a virtual field
// the callback function will be executed each time data load from db
tourSchema.virtual('durationWeeks').get(function() {
  return this.duration / 7;
});

// create a document middleware to generate slugs
// it will run before saving a document
tourSchema.pre('save', function(next) {
  // we have create slug in schema, otherwise slug will not persisted to db
  this.slug = slugify(this.name, { lower: true });
  next(); // it is not required here cause there is one middleware
});

// create another document middleware for testing `post`
// it will run after saving a document
// tourSchema.post('save', function(doc, next) {
//   console.log(doc);
//   next();
// });

// create a query middleware to hide the secret tours from schema
// '/^find/' is a regular expression matches all find methods
tourSchema.pre('/^find/', function(next) {
  this.find({ secretTour: false });

  this.start = Date.now();
  next();
});

// create a query middleware to calculate the query time
tourSchema.post('/^find/', function(docs, next) {
  console.log(`Query took ${Date.now() - this.start} milliseconds!`);
  next();
});

// create an aggregate middleware that hides tours from schema
tourSchema.pre('aggregate', function(next) {
  // `pipeline` returns an array of aggregation pipeline actions
  // we add a match as the first element of the list
  this.pipeline().unshift({ $match: { secretTour: false } });
  next();
});

// it tells mongodb to create a collection called 'Tour' and follows the provided schema
const Tour = mongoose.model('Tour', tourSchema);

module.exports = Tour;
