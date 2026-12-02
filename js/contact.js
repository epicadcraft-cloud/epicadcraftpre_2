/* ==========================================================================
   Epic Adcraft — Contact & Booking Form Handler
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const serviceSelect = document.getElementById('contact-service');
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');

  if (requestedService && serviceSelect) {
    const match = Array.from(serviceSelect.options).find(
      (opt) => opt.value.toLowerCase() === requestedService.toLowerCase()
    );
    if (match) {
      serviceSelect.value = match.value;
    }
  }

  const feedbackEl = document.getElementById('contact-feedback');
  const submitBtn = document.getElementById('contact-submit-btn');

  const showFeedback = (type, message) => {
    if (!feedbackEl) return;
    feedbackEl.className = `form-feedback ${type === 'success' ? 'is-success' : 'is-error'}`;
    feedbackEl.textContent = message;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const service = serviceSelect ? serviceSelect.value : 'General Inquiry';
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !phone || !message) {
      showFeedback('error', 'Please fill in all required fields before submitting.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('error', 'Please enter a valid email address.');
      return;
    }

    const origHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      const response = await fetch('https://formsubmit.co/ajax/hr@epicadcraft.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          _subject: `New Inquiry (${service}) — Epic Adcraft Website`,
          name,
          email,
          phone: `+91 ${phone}`,
          service,
          message
        })
      });

      const result = await response.json();
      if (response.ok && (result.success === 'true' || result.success === true)) {
        showFeedback(
          'success',
          'Thank you! Your inquiry has been sent to hr@epicadcraft.com. Our team will reach out shortly.'
        );
        form.reset();
      } else {
        throw new Error(result.message || 'Unable to send right now.');
      }
    } catch {
      showFeedback(
        'error',
        'Could not send automatically right now. Please email hr@epicadcraft.com or call +91 8281-81-4956.'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
});
