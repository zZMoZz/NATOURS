const AppError = require('./../utils/appError');

const handleCastErrorDB = err => {
  // path: field name
  return new AppError(`Invalid ${err.path}: ${err.value}.`, 400);
};

const handleDuplicateFieldsDB = err => {
  // catch the duplicate value from error message coming from mongodb
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];

  return new AppError(
    `Duplicate field value: ${value}. Please enter another value!`,
    400
  );
};

const handleValidationErrorDB = err => {
  const errorsMsg = Object.values(err.errors).map(el => el.message);
  return new AppError(`Invalid input data. ${errorsMsg.join('. ')}`, 400);
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack
  });
};

const sendErrorProd = (err, res) => {
  // opertional: send message as it is a trusted error
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    });

    // programming: send a general message to don't leak error details
  } else {
    console.error('ERROR', err);
    res.status(500).json({
      status: 'error',
      message: 'something went wrong!'
    });
  }
};

// as the function receives 4 parameters, so it is a global error handling middleware
module.exports = (err, req, res, next) => {
  err.statusCode = err.StatusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    // copy error because we modify it below so don't modify an argument
    let error = { ...err };

    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.name === 'ValidationError')
      error = handleValidationErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);

    sendErrorProd(error, res);
  }
};
