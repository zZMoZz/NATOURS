// This method helps us catch errors automatically for async instead of writing try/catch.
// - It takes the async function (fn)
// - It returns a new function (this what express call).
// - Inside the new function, async function is executed.
// - Since async returns a promise, we use `catch` to catch rejected promises.
// - Calling next(err), will call the general error handler middleware.

module.exports = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
