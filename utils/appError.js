class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : `error`;
    this.isOperational = true;

    // Stack Trace: is a list of function calls that happened before the error
    // This line creates a stack trace for your custom error
    Error.captureStackTrace(this, this.constructor);

    // Note: we pass `this.constructor` to remove it from the stack which means start the stack after this constructor so we don't see `at new AppError (...)` in the stack.
  }
}

module.exports = AppError;
