// Facts that the whole site shares. Change them here, never in a page.
export const site = {
  url: 'https://waslhq.com',
  docs: 'https://docs.waslhq.com',
  // Turn on only when the images on ghcr.io/waslhq are public. See "Release day" in README.md.
  released: process.env.WASL_WEB_RELEASED === 'true' || false,
  version: ''
};

// Addresses of the previous site, sent to the page that replaced them.
export const redirects = {
  'enterprise.html': '/deploy.html',
  'open-source.html': '/developers.html',
  'docs/index.html': `${site.docs}/`,
  'docs/quickstart.html': `${site.docs}/quickstart`,
  'docs/api-gateway.html': `${site.docs}/gateways/api`,
  'docs/ai-gateway.html': `${site.docs}/gateways/ai`,
  'docs/event-gateway.html': `${site.docs}/gateways/event`,
  'docs/flow-runtime.html': `${site.docs}/build/flow-js`,
  'docs/deployments.html': `${site.docs}/build/deployments`,
  'docs/developer-portal.html': `${site.docs}/publish/overview`,
  'docs/policies.html': `${site.docs}/policies/overview`,
  'docs/security.html': `${site.docs}/operations/security`,
  'docs/oauth2-provider.html': `${site.docs}/authentication`,
  'docs/adapters.html': `${site.docs}/plugins/adapters`,
  'docs/troubleshooting.html': `${site.docs}/operations/troubleshooting`
};
