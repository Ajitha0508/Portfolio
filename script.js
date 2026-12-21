(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  // Sticky header elevation
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', syncHeader, { passive: true });
    syncHeader();
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Active nav highlight while scrolling
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a[href^="#"]:not(.nav-cta)'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  // Progressive scroll reveal (keeps everything visible for reduced motion or no JS)
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length) {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  // Profile photo slot: auto-show assets/profile.jpg if present + instant local preview picker
  const profilePhoto = document.getElementById('profile-photo');
  const photoPlaceholder = document.getElementById('photo-placeholder');
  const previewInput = document.getElementById('photo-preview-input');

  if (profilePhoto && photoPlaceholder) {
    const revealPhoto = () => {
      profilePhoto.hidden = false;
      photoPlaceholder.hidden = true;
    };

    const showPlaceholder = () => {
      profilePhoto.hidden = true;
      photoPlaceholder.hidden = false;
    };

    const probe = new Image();
    probe.onload = () => {
      profilePhoto.src = 'assets/profile.jpg';
      revealPhoto();
    };
    probe.onerror = showPlaceholder;
    probe.src = 'assets/profile.jpg';

    if (previewInput) {
      previewInput.addEventListener('change', (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        profilePhoto.src = objectUrl;
        revealPhoto();
        showToast('Preview loaded! Save it as assets/profile.jpg to keep it permanently.');
      });
    }
  }

  // Marquee Pause / Play control (WCAG 2.2.2)
  const marqueeBand = document.querySelector('.marquee-band');
  const marqueeToggle = document.getElementById('marquee-toggle');
  if (marqueeBand && marqueeToggle) {
    marqueeToggle.addEventListener('click', () => {
      const paused = marqueeBand.classList.toggle('is-paused');
      marqueeToggle.textContent = paused ? 'Play' : 'Pause';
      marqueeToggle.setAttribute(
        'aria-label',
        paused ? 'Play scrolling skills strip' : 'Pause scrolling skills strip'
      );
    });
  }

  // Project category filter tabs with WAI-ARIA keyboard navigation
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  const activateFilter = (btn) => {
    const filter = btn.dataset.filter || 'all';
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
    });

    projectCards.forEach((card) => {
      const cats = (card.dataset.category || '').split(/\s+/);
      const show = filter === 'all' || cats.includes(filter);
      card.hidden = !show;
      if (show) {
        card.classList.add('is-visible');
      }
    });
  };

  filterBtns.forEach((btn, idx) => {
    btn.tabIndex = idx === 0 ? 0 : -1;
    btn.addEventListener('click', () => activateFilter(btn));
    btn.addEventListener('keydown', (event) => {
      let targetIdx = null;
      if (event.key === 'ArrowRight') targetIdx = (idx + 1) % filterBtns.length;
      if (event.key === 'ArrowLeft') targetIdx = (idx - 1 + filterBtns.length) % filterBtns.length;
      if (event.key === 'Home') targetIdx = 0;
      if (event.key === 'End') targetIdx = filterBtns.length - 1;
      if (targetIdx !== null) {
        event.preventDefault();
        const nextBtn = filterBtns[targetIdx];
        activateFilter(nextBtn);
        nextBtn.focus();
      }
    });
  });

  // Project case study data & native <dialog> modal
  const PROJECT_DATA = {
    codemind: {
      badge: 'AI & RAG Assistant',
      badgeColor: 'violet',
      image: 'assets/codemind-ai.jpg',
      alt: '3D illustration representing CodeMind AI semantic code indexing and vector search',
      title: 'CodeMind AI – AI-Based Codebase Analysis',
      summary:
        'A Retrieval-Augmented Generation (RAG) assistant built to help developers understand GitHub repositories faster with grounded answers, exact file/line citations, static security analysis, and automated testing support.',
      highlights: [
        'Indexes GitHub repositories in ChromaDB for semantic, context-grounded Q&A with exact file and line citations.',
        'Performs AST-based security checks to surface potential risks directly inside source code.',
        'Generates AI-assisted unit tests alongside a verified suite of 20 automated pytest tests.',
        'Delivered with a FastAPI backend and clean React frontend for fast interactive exploration.'
      ],
      stack: ['Python', 'FastAPI', 'React', 'ChromaDB', 'RAG', 'AST Checks', 'pytest'],
      demoUrl: 'https://ai-based-codebase-analysis.onrender.com'
    },
    parking: {
      badge: 'Full-Stack System',
      badgeColor: 'blue',
      image: 'assets/fog-parking.jpg',
      alt: '3D illustration of a fog-computing smart parking system',
      title: 'Fog-Based Smart Parking System',
      summary:
        'A simulated fog-computing smart parking platform designed to minimize latency and streamline urban parking operations with real-time monitoring, QR validation, and multi-role access control.',
      highlights: [
        'Real-time parking slot availability view powered by a Python REST API backend and React dashboard.',
        'QR-based booking reservations and instant entry validation workflow.',
        'Role-based access control supporting User, Staff, and Admin views.',
        'Analytics dashboard tracking utilization trends and fog-node latency monitoring.'
      ],
      stack: ['Python', 'React', 'REST API', 'QR Validation', 'RBAC', 'Analytics'],
      demoUrl: 'https://smart-parking-frontend-mz5x.onrender.com'
    },
    diagno: {
      badge: 'Health & Wellness Web App',
      badgeColor: 'coral',
      image: 'assets/diagno-ai.jpg',
      alt: '3D illustration representing DiagnoAI symptom pattern analysis',
      title: 'DiagnoAI – AI-Based Symptom Pattern Detection Tool',
      summary:
        'A clean, explainable web application that evaluates user-selected symptom combinations to identify the closest health pattern, paired with risk levels and approachable general wellness guidance.',
      highlights: [
        'Scores symptom combinations to surface the most relevant matching health pattern.',
        'Presents explainable breakdown results so users understand why a pattern matched.',
        'Communicates clear risk-level cues and general wellness guidance responsibly.',
        'Built and shipped rapidly as a polished responsive web application using Lovable.'
      ],
      stack: ['Lovable', 'Web Application', 'Explainable Results', 'Responsive UI'],
      demoUrl: 'https://ai-diagno.lovable.app'
    }
  };

  const modal = document.getElementById('project-modal');
  const modalBadge = document.getElementById('modal-badge');
  const modalImage = document.getElementById('modal-image');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalStack = document.getElementById('modal-stack');
  const modalDemoLink = document.getElementById('modal-demo-link');

  document.querySelectorAll('[data-open-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const key = trigger.dataset.openProject;
      const data = PROJECT_DATA[key];
      if (!data || !modal) return;

      modalBadge.textContent = data.badge;
      modalBadge.className = `project-badge badge-${data.badgeColor}`;
      modalImage.src = data.image;
      modalImage.alt = data.alt;
      modalTitle.textContent = data.title;
      modalSummary.textContent = data.summary;
      modalDemoLink.href = data.demoUrl;

      modalHighlights.replaceChildren(
        ...data.highlights.map((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          return li;
        })
      );

      modalStack.replaceChildren(
        ...data.stack.map((tech) => {
          const li = document.createElement('li');
          li.textContent = tech;
          return li;
        })
      );

      modal.showModal();
    });
  });

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  if (modal && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event, modal);
    });
    modal.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event, modal)) {
        modal.close();
      }
    });
  }

  // Reusable clipboard copy helper
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
  }

  // Save / Print PDF button
  const printResumeBtn = document.getElementById('print-resume-btn');
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Copy-to-clipboard buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy || '';
      const label = btn.dataset.copyLabel || 'Text';
      await copyText(value);

      const original = btn.textContent;
      btn.textContent = 'Copied!';
      showToast(`${label} copied to clipboard.`);
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    });
  });

  // Contact form handler (opens pre-filled email draft or copies formatted message)
  const contactForm = document.getElementById('contact-form');
  const copyMessageBtn = document.getElementById('copy-message-btn');

  const buildMessage = () => {
    const name = document.getElementById('sender-name').value.trim();
    const email = document.getElementById('sender-email').value.trim();
    const subject = document.getElementById('sender-subject').value.trim();
    const message = document.getElementById('sender-message').value.trim();
    return {
      subject,
      body: `Hi Antony Ajitha Mary,\n\n${message}\n\nBest regards,\n${name}\n${email}`
    };
  };

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const { subject, body } = buildMessage();
      const mailto = `mailto:aji0508mary@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      showToast('Opening your email app with your draft message...');
      window.location.href = mailto;
    });
  }

  if (copyMessageBtn && contactForm) {
    copyMessageBtn.addEventListener('click', async () => {
      if (!contactForm.reportValidity()) return;
      const { subject, body } = buildMessage();
      await copyText(`Subject: ${subject}\n\n${body}`);
      const original = copyMessageBtn.textContent;
      copyMessageBtn.textContent = 'Copied!';
      showToast('Formatted message copied to clipboard.');
      setTimeout(() => {
        copyMessageBtn.textContent = original;
      }, 1800);
    });
  }
})();
