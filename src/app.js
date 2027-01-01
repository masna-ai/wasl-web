// Menu, code tabs, copy buttons and the lead form.
{
  const config = window.WASL_WEB_CONFIG || {};
  const analytics = config.analytics || {};
  const track = (...args) => window.gtag && window.gtag(...args);

  if (analytics.ga4MeasurementId && location.hostname.replace(/^www\./, '') === analytics.host) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${analytics.ga4MeasurementId}`;
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analytics.ga4MeasurementId);
  }

  // Menu: the Platform list closes on Escape and on a click elsewhere.
  const nav = document.querySelector('#menu');
  const toggle = document.querySelector('#menuButton');
  const platform = document.querySelector('#platformMenu');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (event) => {
    if (!platform.contains(event.target)) platform.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && platform.open) {
      platform.open = false;
      platform.querySelector('summary').focus();
    }
  });

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const code = button.parentElement.querySelector('code').textContent;
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Select and copy';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
  }

  for (const form of document.querySelectorAll('form[data-lead]')) {
    const message = form.querySelector('[role=status]');
    const button = form.querySelector('button');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const email = form.elements.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = 'Enter an email address, such as name@company.com.';
        form.elements.email.focus();
        return;
      }
      button.disabled = true;
      message.textContent = 'Sending…';
      const interest = form.dataset.lead;
      try {
        const { endpoint, appId, source } = config.leads;
        const answer = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appId, name: '', email, phone: '', metadata: { source, interest, submittedAt: new Date().toISOString() }
          })
        });
        if (!answer.ok) throw new Error(`The lead service answered ${answer.status}`);
        form.reset();
        message.textContent = form.dataset.done;
        track('event', 'generate_lead', { interest });
      } catch {
        message.textContent = 'That did not go through. Please try again in a minute.';
      } finally {
        button.disabled = false;
      }
    });
  }
}
