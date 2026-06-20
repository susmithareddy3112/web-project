/**
 * main.js — Global Site Scripts
 * Portfolio Website — Chinta Susmitha reddy
 * Handles: theme toggle, nav, mobile menu, scroll effects, cursor glow
 */

'use strict';

/* ─────────────────────────────────────────
   1. THEME TOGGLE (Dark / Light)
   ───────────────────────────────────────── */
const ThemeManager = (() => {
  const STORAGE_KEY = 'portfolio-theme';
  const html = document.documentElement;
  let btn;

  const getPreferred = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const apply = (theme) => {
    if (theme === 'light') {
      html.setAttribute('data-theme', 'light');
    } else {
      html.removeAttribute('data-theme');
    }
    localStorage.setItem(STORAGE_KEY, theme);
    updateButton(theme);
  };

  const updateButton = (theme) => {
    if (!btn) return;
    const isDark = theme !== 'light';
    btn.setAttribute('aria-pressed', String(!isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.querySelector('.theme-icon-sun').style.display = isDark ? 'none' : 'block';
    btn.querySelector('.theme-icon-moon').style.display = isDark ? 'block' : 'none';
  };

  const toggle = () => {
    const current = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    apply(current === 'dark' ? 'light' : 'dark');
  };

  const init = () => {
    btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', toggle);
    }
    apply(getPreferred());

    // Listen for OS theme changes
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        apply(e.matches ? 'light' : 'dark');
      }
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   2. NAVIGATION
   ───────────────────────────────────────── */
const NavManager = (() => {
  let nav, burger, mobileMenu, overlay;
  let isMenuOpen = false;

  const setActive = () => {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      const isActive = href === currentPath || 
                       (currentPath === '' && href === 'index.html') ||
                       (currentPath === 'index.html' && href === 'index.html');
      link.classList.toggle('active', isActive);
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
  };

  const openMenu = () => {
    isMenuOpen = true;
    mobileMenu.classList.add('open');
    burger.classList.add('active');
    burger.setAttribute('aria-expanded', 'true');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    // Focus first nav link
    const firstLink = mobileMenu.querySelector('.nav-link');
    if (firstLink) firstLink.focus();
  };

  const closeMenu = () => {
    isMenuOpen = false;
    mobileMenu.classList.remove('open');
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
  };

  const handleScroll = () => {
    if (nav) {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    }
  };

  const handleKeydown = (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      closeMenu();
      burger.focus();
    }
    // Trap focus within mobile menu
    if (isMenuOpen && e.key === 'Tab') {
      const focusable = mobileMenu.querySelectorAll('a, button, [tabindex="0"]');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const init = () => {
    nav        = document.getElementById('main-nav');
    burger     = document.getElementById('nav-burger');
    mobileMenu = document.getElementById('mobile-menu');
    overlay    = document.getElementById('nav-overlay');

    if (burger && mobileMenu) {
      burger.addEventListener('click', () => isMenuOpen ? closeMenu() : openMenu());
      overlay?.addEventListener('click', closeMenu);

      // Close menu on nav link click
      mobileMenu.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', closeMenu);
      });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('keydown', handleKeydown);
    setActive();
    handleScroll();
  };

  return { init };
})();


/* ─────────────────────────────────────────
   3. BACK TO TOP BUTTON
   ───────────────────────────────────────── */
const BackToTop = (() => {
  const init = () => {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   4. CURSOR GLOW EFFECT (desktop only)
   ───────────────────────────────────────── */
const CursorGlow = (() => {
  const init = () => {
    if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch

    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);

    let mouseX = 0, mouseY = 0;
    let glowX = 0, glowY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const animate = () => {
      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;
      glow.style.left = glowX + 'px';
      glow.style.top  = glowY + 'px';
      requestAnimationFrame(animate);
    };
    animate();
  };

  return { init };
})();


/* ─────────────────────────────────────────
   5. SMOOTH SCROLL FOR ANCHOR LINKS
   ───────────────────────────────────────── */
const SmoothScroll = (() => {
  const init = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      });
    });
  };

  return { init };
})();


/* ─────────────────────────────────────────
   6. ACTIVE NAV ON SCROLL (single-page sections)
   ───────────────────────────────────────── */
const ScrollSpy = (() => {
  const init = () => {
    const sections = document.querySelectorAll('section[id]');
    if (sections.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        }
      });
    }, { threshold: 0.5, rootMargin: '-80px 0px -40% 0px' });

    sections.forEach(section => observer.observe(section));
  };

  return { init };
})();


/* ─────────────────────────────────────────
   7. INITIALIZE ALL MODULES
   ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  NavManager.init();
  BackToTop.init();
  CursorGlow.init();
  SmoothScroll.init();
  ScrollSpy.init();

  // Page enter animation
  document.body.classList.add('page-enter');
});
