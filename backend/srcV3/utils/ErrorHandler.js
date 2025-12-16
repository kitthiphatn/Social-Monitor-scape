class ErrorHandler {
  throwIf(fn, status, errorType, errorMessage) {
    return (result) =>
      fn(result) ? this.throwError(status, errorType, errorMessage)() : result
  }

  throwError(status, errorType, errorMessage) {
    return (e) => {
      if (!e) e = new Error(errorMessage || 'Default Error')
      e.status = status
      e.errorType = errorType
      throw e
    }
  }

  sendError(req, res, error) {
    console.log(
      `error ,Error during processing request: ${`${req.protocol}://${req.get(
        'host',
      )}${req.originalUrl}`} details message: ${error}`,
      'error',
    )
    res.status(error?.status || 500).json({
      type: 'error',
      message: error?.message || 'Unhandled Error',
      code: error?.code || 'Unhandled Error',
    })
  }
}
module.exports = ErrorHandler
