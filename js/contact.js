/**
 * contact.js — Contact Form Validation & Submission
 * Portfolio Website — Chinta Susmitha reddy
 * WCAG 2.1 AA compliant form with live error feedback
 */

'use strict';

const ContactForm = (() => {

  /* ── Validation Rules ── */
  const validators = {
    name: (val) => {
      if (!val.trim()) return 'Please enter your full name.';
      if (val.trim().length < 2) return 'Name must be at least 2 characters.';
      return null;
    },
    email: (val) => {
      if (!val.trim()) return 'Please enter your email address.';
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(val.trim())) return 'Please enter a valid email address.';
      return null;
    },
    subject: (val) => {
      if (!val.trim()) return 'Please enter a subject.';
      if (val.trim().length < 3) return 'Subject must be at least 3 characters.';
      return null;
    },
    message: (val) => {
      if (!val.trim()) return 'Please enter your message.';
      if (val.trim().length < 20) return 'Message must be at least 20 characters.';
      return null;
    }
  };

  /* ── Show Field Error ── */
  const showError = (field, message) => {
    const errorEl = document.getElementById(`${field.id}-error`);
    field.classList.add('invalid');
    field.classList.remove('valid');
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', `${field.id}-error`);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.removeAttribute('hidden');
    }
  };

  /* ── Clear Field Error ── */
  const clearError = (field) => {
    const errorEl = document.getElementById(`${field.id}-error`);
    field.classList.remove('invalid');
    field.classList.add('valid');
    field.setAttribute('aria-invalid', 'false');
    field.removeAttribute('aria-describedby');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.setAttribute('hidden', '');
    }
  };

  /* ── Validate Single Field ── */
  const validateField = (field) => {
    const rule = validators[field.name];
    if (!rule) return true;
    const error = rule(field.value);
    if (error) {
      showError(field, error);
      return false;
    } else {
      clearError(field);
      return true;
    }
  };

  /* ── Simulate Form Submission ── */
  const submitForm = async (form, submitBtn, statusEl) => {
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    submitBtn.innerHTML = `
      <span class="btn-spinner" aria-hidden="true"></span>
      Sending…
    `;

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1800));

    // Show success
    form.reset();
    form.querySelectorAll('.form-control').forEach(f => {
      f.classList.remove('valid', 'invalid');
    });

    statusEl.className = 'form-status success';
    statusEl.setAttribute('role', 'alert');
    statusEl.innerHTML = `
      <svg class="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <div>
        <strong>Message sent successfully!</strong>
        <p>Thank you for reaching out. I'll get back to you within 24 hours.</p>
      </div>
    `;
    statusEl.removeAttribute('hidden');
    statusEl.focus();

    // Reset button
    submitBtn.disabled = false;
    submitBtn.setAttribute('aria-busy', 'false');
    submitBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
      </svg>
      Send Message
    `;

    // Auto-hide after 8 seconds
    setTimeout(() => {
      statusEl.setAttribute('hidden', '');
    }, 8000);
  };

  /* ── Character Count for Textarea ── */
  const initCharCount = () => {
    const message   = document.getElementById('message');
    const countEl   = document.getElementById('message-count');
    if (!message || !countEl) return;

    const maxLen = 1000;
    message.setAttribute('maxlength', maxLen);

    const update = () => {
      const remaining = maxLen - message.value.length;
      countEl.textContent = `${message.value.length} / ${maxLen}`;
      countEl.className   = remaining < 50 ? 'char-count warning' : 'char-count';
    };

    message.addEventListener('input', update);
    update();
  };

  /* ── Init ── */
  const init = () => {
    const form      = document.getElementById('contact-form');
    const statusEl  = document.getElementById('form-status');
    const submitBtn = document.getElementById('form-submit');
    if (!form) return;

    initCharCount();

    // Live validation on blur
    form.querySelectorAll('.form-control').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('invalid')) validateField(field);
      });
    });

    // Form submit
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Validate all fields
      let isValid = true;
      form.querySelectorAll('.form-control').forEach(field => {
        if (!validateField(field)) isValid = false;
      });

      if (!isValid) {
        // Focus first error
        const firstError = form.querySelector('.invalid');
        if (firstError) firstError.focus();
        return;
      }

      await submitForm(form, submitBtn, statusEl);
    });
  };

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
  ContactForm.init();
});
