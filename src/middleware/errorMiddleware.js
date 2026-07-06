module.exports = (err, req, res, next) => {
  console.error('Global error handler:', err);
  const status = err.status || 500;
  const message = err.message || 'Server error';
  res.status(status).json({ success: false, message });
};
