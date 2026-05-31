document.addEventListener('DOMContentLoaded', () => {

  // ══════════════════════════════════════════════════════
  //  1. ACCORDION — open/close with cross-panel highlight
  // ══════════════════════════════════════════════════════
  const accItems   = document.querySelectorAll('.acc-item');
  const ctaBtn     = document.querySelector('.cta-btn');
  const allProps   = document.querySelectorAll('.sidebar-props li');

  function clearPropHighlights() {
    allProps.forEach(p => p.classList.remove('prop-lit'));
  }

  function highlightProp(propId) {
    clearPropHighlights();
    if (!propId) return;
    const target = document.getElementById(propId);
    if (target) {
      target.classList.add('prop-lit');
      // Also pulse the CTA button to draw attention
      pulseCTA();
    }
  }

  function pulseCTA() {
    if (!ctaBtn) return;
    ctaBtn.classList.remove('pulsing');
    // Trigger reflow to restart animation
    void ctaBtn.offsetWidth;
    ctaBtn.classList.add('pulsing');
    setTimeout(() => ctaBtn.classList.remove('pulsing'), 950);
  }

  accItems.forEach(item => {
    const trigger = item.querySelector('.acc-trigger');
    const isOpen  = item.classList.contains('active');

    // Highlight prop for the initially open item
    if (isOpen) {
      const linkedId = item.dataset.link;
      if (linkedId) {
        const target = document.getElementById(linkedId);
        if (target) target.classList.add('prop-lit');
      }
    }

    trigger.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');

      // Collapse all
      accItems.forEach(i => {
        i.classList.remove('active');
        i.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
      });

      if (!wasActive) {
        // Open clicked item
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        // Cross-highlight the matching right-panel prop
        highlightProp(item.dataset.link);
      } else {
        // Closed — clear highlights
        clearPropHighlights();
      }
    });
  });


  // ══════════════════════════════════════════════════════
  //  2. FEATURE CARD HOVER → prop highlight
  // ══════════════════════════════════════════════════════
  const featureCardMap = {
    'feature-cashless':   'prop-cashless',
    'feature-scooter':    'prop-activation',
    'feature-evacuation': 'prop-helpline',
  };

  Object.entries(featureCardMap).forEach(([cardId, propId]) => {
    const card = document.getElementById(cardId);
    if (!card) return;

    card.addEventListener('mouseenter', () => highlightProp(propId));
    card.addEventListener('mouseleave', () => {
      // Restore highlight for the active accordion, or clear
      const activeItem = document.querySelector('.acc-item.active');
      if (activeItem && activeItem.dataset.link) {
        highlightProp(activeItem.dataset.link);
      } else {
        clearPropHighlights();
      }
    });
  });


  // ══════════════════════════════════════════════════════
  //  3. SCROLL → CTA PULSE (every 2 accordion heights scrolled)
  // ══════════════════════════════════════════════════════
  let lastPulseY = 0;
  const PULSE_DISTANCE = 280; // px of scroll before next pulse

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled - lastPulseY > PULSE_DISTANCE) {
      lastPulseY = scrolled;
      pulseCTA();
    }
  }, { passive: true });


  // ══════════════════════════════════════════════════════
  //  4. FEATURE CARD 3D TILT
  // ══════════════════════════════════════════════════════
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const dx  = (e.clientX - r.left  - r.width  / 2) / r.width;
      const dy  = (e.clientY - r.top   - r.height / 2) / r.height;
      card.style.transform = `translateY(-4px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });


  // ══════════════════════════════════════════════════════
  //  5. SIDEBAR ENTRANCE ANIMATION
  // ══════════════════════════════════════════════════════
  const sidebarChildren = document.querySelectorAll('.sidebar-body > *');
  sidebarChildren.forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(18px)';
    el.style.transition = `opacity 0.45s ease ${0.1 + i * 0.09}s, transform 0.45s ease ${0.1 + i * 0.09}s`;
    // Trigger after a tick
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    }));
  });

});
