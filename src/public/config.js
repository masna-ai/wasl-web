// Read by app.js in the browser. Safe to commit: no secrets.
window.WASL_WEB_CONFIG = {
  // The same lead service the teaser uses.
  leads: {
    endpoint: 'https://nayma-unified-leads-capture-795256461991.me-central1.run.app/',
    appId: 'wasl',
    source: 'wasl-web'
  },
  // Loaded on waslhq.com only, never on a local or preview address.
  analytics: { host: 'waslhq.com', ga4MeasurementId: 'G-YTFP7XZ9RZ' }
};
