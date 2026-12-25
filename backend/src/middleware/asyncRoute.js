/** Express 4 does not catch errors from async routes. This passes them to the error handler. */
export const asyncRoute = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (error) {
    next(error);
  }
};
