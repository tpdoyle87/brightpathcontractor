/**
 * Extremely basic daemon that keeps the application running forever
 * This is imported by keepalive.js
 */

// Create a self-contained daemon that doesn't depend on anything
// and can't be unintentionally garbage collected
(function startDaemon() {
  console.log('Starting persistence daemon');
  
  // Keep stdin open
  process.stdin.resume();

  // Never-ending Promise
  new Promise(() => {
    /* never resolves */
  });

  // First timer - runs forever
  setInterval(() => {
    /* empty */
  }, 60000);

  // Second timer with different interval for redundancy
  setInterval(() => {
    /* empty */
  }, 3600000);

  // Block all exit signals
  process.on('exit', function() {
    console.log('Intercepted exit signal, preventing exit');
    setTimeout(function() {
      console.log('Application should still be running');
    }, 1000);
  });

  // Capture all signal types
  ['SIGINT', 'SIGTERM', 'SIGQUIT', 'SIGHUP'].forEach(signal => {
    process.on(signal, () => {
      console.log(`Received ${signal}, ignoring to keep server alive`);
    });
  });

  // Handle uncaught exceptions and unhandled rejections
  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
  });

  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
  });

  // Make sure even 'beforeExit' doesn't stop us
  process.on('beforeExit', () => {
    console.log('Intercepted beforeExit, scheduling new timer to prevent exit');
    setTimeout(() => {}, 10000);
  });

  console.log('Daemon started successfully - application should not exit');
})();