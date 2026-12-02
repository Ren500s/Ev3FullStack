const fs = require('node:fs');
const path = require('node:path');
module.exports = function (config) {
  // Respeta CHROME_BIN; detecta instalaciones normales de Windows sin desactivar sandbox.
  if (!process.env.CHROME_BIN && process.platform === 'win32') {
    const candidatos = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).map(base => path.join(base, 'Google/Chrome/Application/chrome.exe'));
    const chrome = candidatos.find(archivo => fs.existsSync(archivo));
    if (chrome) process.env.CHROME_BIN = chrome;
  }
  config.set({
    basePath: '..',
    frameworks: ['jasmine'],
    files: [
      { pattern: 'frontend/tests/jasmine/**/*.spec.js', watched: true },
      { pattern: 'frontend/src/**/*.css', included: false, watched: true },
      { pattern: 'frontend/node_modules/bootstrap/dist/css/bootstrap.min.css', included: false, watched: false },
      { pattern: 'productos/*.{html,js}', included: false, watched: true },
      { pattern: 'carrito/*.{html,js}', included: false, watched: true },
      { pattern: 'admin/*.{html,js}', included: false, watched: true },
      { pattern: 'img/*', included: false, watched: false },
    ],
    preprocessors: { 'frontend/tests/jasmine/**/*.spec.js': ['esbuild'] },
    esbuild: {
      loader: { '.js': 'jsx', '.css': 'empty' }, target: 'es2022', jsx: 'automatic', sourcemap: 'inline',
      define: { 'process.env.NODE_ENV': '"development"' },
    },
    browsers: ['ChromeHeadless'],
    proxies: { '/img/': '/base/img/' },
    reporters: ['dots'],
    singleRun: true,
    autoWatch: false,
    client: { jasmine: { random: false, timeoutInterval: 10000 } },
    browserNoActivityTimeout: 30000,
    browserConsoleLogOptions: { level: 'error', terminal: true },
  });
};

