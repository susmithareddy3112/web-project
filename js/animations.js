/**
 * animations.js — Scroll Reveals, Typewriter, Counters, Progress Bars
 * Portfolio Website — Chinta Susmitha reddy
 */

'use strict';

/* ─────────────────────────────────────────
   1. SCROLL REVEAL (IntersectionObserver)
   ───────────────────────────────────────── */
const ScrollReveal = (() => {
  const init = () => {
    const elements = document.querySelectorAll('.reveal');
    if (elements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    });

    elements.forEach(el => observer.observe(el));
  };

  return { init };
})();


/* ─────────────────────────────────────────
   2. TYPEWRITER EFFECT
   ───────────────────────────────────────── */
const Typewriter = (() => {
  const init = (elementId, phrases, options = {}) => {
    const el = document.getElementById(elementId);
    if (!el) return;

    const {
      typingSpeed  = 80,
      deletingSpeed = 50,
      pauseAfterType = 2000,
      pauseAfterDelete = 500,
    } = options;

    let phraseIndex  = 0;
    let charIndex    = 0;
    let isDeleting   = false;

    const tick = () => {
      const currentPhrase = phrases[phraseIndex];
      
      if (isDeleting) {
        el.textContent = currentPhrase.slice(0, charIndex - 1);
        charIndex--;
      } else {
        el.textContent = currentPhrase.slice(0, charIndex + 1);
        charIndex++;
      }

      let delay = isDeleting ? deletingSpeed : typingSpeed;

      if (!isDeleting && charIndex === currentPhrase.length) {
        delay = pauseAfterType;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = pauseAfterDelete;
      }

      setTimeout(tick, delay);
    };

    tick();
  };

  return { init };
})();


/* ─────────────────────────────────────────
   3. ANIMATED COUNTERS
   ───────────────────────────────────────── */
const AnimatedCounter = (() => {
  const easeOutQuad = (t) => t * (2 - t);

  const animate = (el, target, duration = 2000, suffix = '') => {
    const start = performance.now();
    
    const update = (time) => {
      const elapsed  = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.floor(easeOutQuad(progress) * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  const init = () => {
    const counters = document.querySelectorAll('[data-counter]');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.getAttribute('data-counter'), 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const dur    = parseInt(el.getAttribute('data-duration') || '2000', 10);
          animate(el, target, dur, suffix);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  };

  return { init };
})();


/* ─────────────────────────────────────────
   4. SKILL PROGRESS BARS
   ───────────────────────────────────────── */
const ProgressBars = (() => {
  const init = () => {
    const bars = document.querySelectorAll('.progress-bar-fill');
    if (bars.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const level = bar.getAttribute('data-level') || '0';
          // Slight delay for stagger effect
          const delay = bar.getAttribute('data-delay') || '0';
          setTimeout(() => {
            bar.style.width = level + '%';
            bar.setAttribute('aria-valuenow', level);
          }, parseInt(delay));
          observer.unobserve(bar);
        }
      });
    }, { threshold: 0.3 });

    bars.forEach(bar => observer.observe(bar));
  };

  return { init };
})();


/* ─────────────────────────────────────────
   5. PROJECT FILTER
   ───────────────────────────────────────── */
const ProjectFilter = (() => {
  const init = () => {
    const filterBtns = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('[data-category]');
    if (filterBtns.length === 0) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const filter = btn.getAttribute('data-filter');

        projectCards.forEach(card => {
          const category = card.getAttribute('data-category');
          const show = filter === 'all' || category === filter;

          if (show) {
            card.style.display = '';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0) scale(1)';
            }, 10);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px) scale(0.95)';
            setTimeout(() => {
              card.style.display = 'none';
            }, 300);
          }
        });
      });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   6. PROJECT MODAL
   ───────────────────────────────────────── */
const ProjectModal = (() => {
  let modal, closeBtn, lastFocused;

  const open = (data) => {
    if (!modal) return;
    lastFocused = document.activeElement;

    document.getElementById('modal-title').textContent  = data.title;
    document.getElementById('modal-desc').textContent   = data.desc;
    document.getElementById('modal-tags').innerHTML     = data.tags.map(t => `<span class="skill-badge">${t}</span>`).join('');
    document.getElementById('modal-live').href          = data.live || '#';
    document.getElementById('modal-github').href        = data.github || '#';

    modal.removeAttribute('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Animate in
    requestAnimationFrame(() => modal.classList.add('open'));

    // Focus trap
    closeBtn.focus();
  };

  const close = () => {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';

    setTimeout(() => {
      modal.setAttribute('hidden', '');
      modal.setAttribute('aria-hidden', 'true');
      if (lastFocused) lastFocused.focus();
    }, 300);
  };

  const init = () => {
    modal    = document.getElementById('project-modal');
    closeBtn = document.getElementById('modal-close');
    if (!modal) return;

    closeBtn.addEventListener('click', close);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hasAttribute('hidden')) close();
    });

    // Open modal on card button click
    document.querySelectorAll('[data-modal-trigger]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('[data-modal-data]');
        if (!card) return;
        try {
          const data = JSON.parse(card.getAttribute('data-modal-data'));
          open(data);
        } catch (err) {
          console.error('Modal data parse error:', err);
        }
      });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   7. STAGGER CHILDREN ANIMATION
   ───────────────────────────────────────── */
const StaggerChildren = (() => {
  const init = () => {
    const staggerParents = document.querySelectorAll('[data-stagger]');
    staggerParents.forEach(parent => {
      const children = parent.children;
      Array.from(children).forEach((child, i) => {
        child.style.animationDelay = `${i * 0.1}s`;
        child.classList.add('reveal', `reveal-delay-${Math.min(i + 1, 6)}`);
      });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   8. INITIALIZE
   ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  ScrollReveal.init();
  AnimatedCounter.init();
  ProgressBars.init();
  ProjectFilter.init();
  ProjectModal.init();

  // Typewriter on home page
  const typeEl = document.getElementById('typewriter-text');
  if (typeEl) {
    Typewriter.init('typewriter-text', [
      'Full-Stack Developer',
      'UI/UX Enthusiast',
      'Problem Solver',
      'Open Source Contributor',
      'Creative Coder'
    ]);
  }
});
