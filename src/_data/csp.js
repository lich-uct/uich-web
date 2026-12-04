// Content-Security-Policy vložená do každé stránky jako <meta>. Na serveru ji lépe posílat hlavičkou, viz docs/BEZPECNOST.md.
// Jediná vnější služba je kalendář Google ve stránce Studovna B1322 (frame-src).
module.exports = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "frame-src https://calendar.google.com",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
