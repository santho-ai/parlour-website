/* =============================================
   GLAMORA SALON — MAIN JAVASCRIPT
   ============================================= */

'use strict';

// ============================================================
// THEME SYSTEM
// ============================================================
const THEMES = [
  { id: '1', name: 'Elegant Feminine', swatch: 'linear-gradient(135deg,#d4608e,#f0a4c4)' },
  { id: '2', name: 'Luxury Gold',      swatch: 'linear-gradient(135deg,#c9a84c,#f0d07a)' },
  { id: '3', name: 'Modern Minimal',   swatch: 'linear-gradient(135deg,#2d2d2d,#888)' },
  { id: '4', name: 'Dark Glam',        swatch: 'linear-gradient(135deg,#7c3aed,#ec4899)' },
  { id: '5', name: 'Youth Trendy',     swatch: 'linear-gradient(135deg,#ff4f7b,#ff8c42)' },
];

function applyTheme(id) {
  document.documentElement.setAttribute('data-theme', id);
  localStorage.setItem('glamora-theme', id);
  document.querySelectorAll('.theme-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.themeId === id);
  });
}

function initTheme() {
  const saved = localStorage.getItem('glamora-theme') || '1';
  applyTheme(saved);

  const dropdown = document.querySelector('.theme-dropdown');
  THEMES.forEach(t => {
    const el = document.createElement('div');
    el.className = 'theme-option';
    el.dataset.themeId = t.id;
    el.innerHTML = `<span class="swatch" style="background:${t.swatch}"></span> ${t.name}`;
    el.addEventListener('click', () => {
      applyTheme(t.id);
      dropdown.classList.remove('open');
    });
    dropdown.appendChild(el);
  });

  document.querySelector('.theme-btn').addEventListener('click', e => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });
  document.addEventListener('click', () => dropdown.classList.remove('open'));
}

// ============================================================
// CUSTOM CURSOR
// ============================================================
function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  let mouseX = 0, mouseY = 0, outX = 0, outY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function animateOutline() {
    outX += (mouseX - outX) * 0.18;
    outY += (mouseY - outY) * 0.18;
    outline.style.left = outX + 'px';
    outline.style.top = outY + 'px';
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  document.querySelectorAll('a, button, .service-card, .staff-card, .gallery-item, .slot-chip').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

// ============================================================
// PARTICLES
// ============================================================
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  const NUM = 55;
  const particles = [];

  class Particle {
    constructor() { this.reset(true); }
    reset(random = false) {
      this.x = Math.random() * W;
      this.y = random ? Math.random() * H : H + 10;
      this.size = Math.random() * 3 + 1;
      this.speedY = -(Math.random() * 0.6 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.6 + 0.2;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      if (this.y < -10 || this.life > this.maxLife) this.reset();
    }
    draw() {
      const style = getComputedStyle(document.documentElement);
      const accent = style.getPropertyValue('--accent').trim() || '#d4608e';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = this.opacity * (1 - this.life / this.maxLife);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  for (let i = 0; i < NUM; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
}

// ============================================================
// NAVBAR
// ============================================================
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const ham = document.querySelector('.hamburger');
  const menu = document.querySelector('.nav-menu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  ham.addEventListener('click', () => {
    ham.classList.toggle('active');
    menu.classList.toggle('mobile-open');
  });

  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
      ham.classList.remove('active');
      menu.classList.remove('mobile-open');
    });
  });
}

// ============================================================
// OFFER BANNER
// ============================================================
function initOfferBanner() {
  const close = document.querySelector('.offer-close');
  const banner = document.querySelector('.offer-banner');
  if (!close || !banner) return;
  close.addEventListener('click', () => {
    banner.style.height = banner.offsetHeight + 'px';
    banner.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      banner.style.transition = 'height 0.4s ease, opacity 0.4s ease';
      banner.style.height = '0';
      banner.style.opacity = '0';
    });
    setTimeout(() => banner.remove(), 450);
  });
}

// ============================================================
// AVAILABLE SLOTS
// ============================================================
const ALL_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM'];
const BUSY_SLOTS = ['10:00 AM','12:00 PM','3:00 PM'];

let selectedSlot = null;

function initSlots() {
  const grid = document.querySelector('.slots-grid');
  if (!grid) return;

  const dateEl = document.querySelector('.slots-date');
  const today = new Date();
  if (dateEl) dateEl.textContent = today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  ALL_SLOTS.forEach(time => {
    const isBusy = BUSY_SLOTS.includes(time);
    const chip = document.createElement('button');
    chip.className = `slot-chip ${isBusy ? 'busy' : 'available'}`;
    chip.textContent = time;
    chip.disabled = isBusy;
    chip.addEventListener('click', () => {
      if (isBusy) return;
      document.querySelectorAll('.slot-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedSlot = time;
      // Pre-fill booking form time if select exists
      const timeSelect = document.getElementById('book-time');
      if (timeSelect) {
        for (let opt of timeSelect.options) {
          if (opt.value === time) { opt.selected = true; break; }
        }
      }
    });
    grid.appendChild(chip);
  });
}

// ============================================================
// BOOKING FORM
// ============================================================
function initBooking() {
  const form = document.getElementById('booking-form');
  const successEl = document.getElementById('booking-success');
  const resetBtn = document.getElementById('reset-booking');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('book-name').value.trim();
    const phone = document.getElementById('book-phone').value.trim();
    const service = document.getElementById('book-service').value;
    const date = document.getElementById('book-date').value;
    const time = document.getElementById('book-time').value;

    if (!name || !phone || !service || !date || !time) {
      showToast('Please fill all fields!', 'error');
      return;
    }

    // Simulate submit
    const btn = form.querySelector('.btn-submit');
    btn.disabled = true;
    btn.textContent = 'Booking...';
    btn.style.opacity = '0.7';

    setTimeout(() => {
      const box = document.querySelector('.confirmation-box');
      if (box) {
        box.innerHTML = `📋 <strong>Service:</strong> ${service}<br>
          📅 <strong>Date:</strong> ${new Date(date).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}<br>
          ⏰ <strong>Time:</strong> ${time}<br>
          👤 <strong>Name:</strong> ${name}<br>
          📱 <strong>Phone:</strong> ${phone}`;
      }
      form.style.display = 'none';
      successEl.classList.add('show');
      showToast('Appointment booked successfully! 🎉', 'success');
    }, 1200);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      form.style.display = 'block';
      successEl.classList.remove('show');
      const btn = form.querySelector('.btn-submit');
      btn.disabled = false;
      btn.textContent = 'Confirm Appointment ✨';
      btn.style.opacity = '1';
    });
  }

  // Set min date to today
  const dateInput = document.getElementById('book-date');
  if (dateInput) {
    const today = new Date();
    dateInput.min = today.toISOString().split('T')[0];
    dateInput.value = today.toISOString().split('T')[0];
  }
}

// ============================================================
// GALLERY LIGHTBOX
// ============================================================
function initGallery() {
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbClose = document.getElementById('lightbox-close');
  if (!lightbox) return;

  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      lbImg.src = img.src;
      lightbox.classList.add('open');
    });
  });

  lbClose.addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') lightbox.classList.remove('open');
  });
}

// ============================================================
// BEFORE / AFTER SLIDER
// ============================================================
function initBeforeAfter() {
  const slider = document.querySelector('.ba-slider');
  const afterEl = document.querySelector('.ba-after');
  const container = document.querySelector('.before-after-container');
  if (!slider || !afterEl || !container) return;

  let isDragging = false;

  function update(x) {
    const rect = container.getBoundingClientRect();
    let pct = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    slider.style.left = pct * 100 + '%';
    afterEl.style.clipPath = `inset(0 ${(1 - pct) * 100}% 0 0)`;
  }

  slider.addEventListener('mousedown', () => isDragging = true);
  document.addEventListener('mouseup', () => isDragging = false);
  container.addEventListener('mousemove', e => { if (isDragging) update(e.clientX); });
  container.addEventListener('touchmove', e => update(e.touches[0].clientX), { passive: true });
  container.addEventListener('touchstart', () => isDragging = true, { passive: true });
  document.addEventListener('touchend', () => isDragging = false);
}

// ============================================================
// CHATBOT
// ============================================================
const CHATBOT_FLOW = {
  start: {
    text: "Hi! 👋 Welcome to Glamora Salon! How can I help you today?",
    replies: [
      { label: '📅 Book an Appointment', next: 'book' },
      { label: '✨ View Our Services', next: 'services' },
      { label: '📍 Contact & Location', next: 'contact' },
      { label: '💰 See Offers & Prices', next: 'offers' },
    ]
  },
  book: {
    text: "Great choice! 💅 You can book directly here or call us. What would you prefer?",
    replies: [
      { label: '📝 Book via Form', action: () => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: '📱 Call Us: +91 98765 43210', action: () => window.open('tel:+919876543210') },
      { label: '💬 WhatsApp Booking', action: () => window.open('https://wa.me/919876543210?text=Hi! I want to book an appointment') },
      { label: '🔙 Back to Menu', next: 'start' },
    ]
  },
  services: {
    text: "We offer premium beauty services! ✨ Our top services are:",
    extra: "💆 Facial – ₹799 | ✂ Haircut – ₹499 | 💇 Hair Spa – ₹999 | 💄 Makeup – ₹1499 | 🪒 Beard Grooming – ₹349",
    replies: [
      { label: '📅 Book a Service', next: 'book' },
      { label: '🔙 Back to Menu', next: 'start' },
    ]
  },
  contact: {
    text: "📍 Find us at: 42, MG Road, Koramangala, Bangalore — 560034\n⏰ Open: Mon–Sat 9AM–8PM | Sun 10AM–6PM\n📞 +91 98765 43210",
    replies: [
      { label: '🗺 Open in Google Maps', action: () => window.open('https://maps.google.com?q=Koramangala+Bangalore') },
      { label: '🔙 Back to Menu', next: 'start' },
    ]
  },
  offers: {
    text: "🎉 Today's Special Offers!\n\n⭐ 20% OFF all services — today only!\n💆 Hair Spa + Facial Combo — ₹1499 (Save ₹300!)\n👰 Bridal Package — Starting ₹3999",
    replies: [
      { label: '📅 Book & Avail Offer', next: 'book' },
      { label: '🔙 Back to Menu', next: 'start' },
    ]
  }
};

let chatOpen = false;

function initChatbot() {
  const toggle = document.getElementById('chat-toggle');
  const window_ = document.getElementById('chatbot-window');
  const messages = document.getElementById('chat-messages');
  const closeBtn = document.getElementById('chat-close');
  if (!toggle || !window_) return;

  toggle.addEventListener('click', () => {
    chatOpen = !chatOpen;
    window_.classList.toggle('open', chatOpen);
    toggle.innerHTML = chatOpen ? '✕' : '💬';
    if (chatOpen && messages.children.length === 0) {
      setTimeout(() => addBotMessage('start'), 300);
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      chatOpen = false;
      window_.classList.remove('open');
      toggle.innerHTML = '💬';
    });
  }

  function addBotMessage(flowKey) {
    const flow = CHATBOT_FLOW[flowKey];
    if (!flow) return;

    // Typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'chat-msg bot';
    typingEl.innerHTML = '<div class="chat-bubble" style="color:var(--text-muted);font-size:0.8rem;">✦ typing…</div>';
    messages.appendChild(typingEl);
    messages.scrollTop = messages.scrollHeight;

    setTimeout(() => {
      typingEl.remove();
      const msgEl = document.createElement('div');
      msgEl.className = 'chat-msg bot';
      let html = `<div class="chat-bubble">${flow.text.replace(/\n/g, '<br>')}`;
      if (flow.extra) html += `<br><br><em style="font-size:0.8rem;opacity:0.8">${flow.extra}</em>`;
      html += '</div>';
      if (flow.replies) {
        html += '<div class="chat-quick-replies">';
        flow.replies.forEach(r => {
          html += `<button class="quick-reply" data-next="${r.next || ''}" data-label="${r.label}">${r.label}</button>`;
        });
        html += '</div>';
      }
      msgEl.innerHTML = html;
      messages.appendChild(msgEl);
      messages.scrollTop = messages.scrollHeight;

      msgEl.querySelectorAll('.quick-reply').forEach((btn, i) => {
        const reply = flow.replies[i];
        btn.addEventListener('click', () => {
          addUserMessage(reply.label);
          if (reply.action) {
            reply.action();
            setTimeout(() => addBotMessage('start'), 600);
          } else if (reply.next) {
            setTimeout(() => addBotMessage(reply.next), 600);
          }
        });
      });
    }, 800);
  }

  function addUserMessage(text) {
    const el = document.createElement('div');
    el.className = 'chat-msg user';
    el.innerHTML = `<div class="chat-bubble">${text}</div>`;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }
}

// ============================================================
// SCROLL REVEAL
// ============================================================
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    observer.observe(el);
  });
}

// ============================================================
// SMOOTH SCROLL NAV LINKS
// ============================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        const offset = 80;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
      }
    });
  });
}

// ============================================================
// BOOKING QUICK-TRIGGER FROM SERVICE CARDS
// ============================================================
function initServiceBooking() {
  document.querySelectorAll('.btn-book[data-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      const service = btn.dataset.service;
      const serviceSelect = document.getElementById('book-service');
      if (serviceSelect) {
        for (let opt of serviceSelect.options) {
          if (opt.value === service) { opt.selected = true; break; }
        }
      }
      const bookingSection = document.getElementById('booking');
      if (bookingSection) {
        window.scrollTo({ top: bookingSection.offsetTop - 80, behavior: 'smooth' });
      }
    });
  });
}

// ============================================================
// COUNTER ANIMATION
// ============================================================
function initCounters() {
  const counters = document.querySelectorAll('.count-up');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.floor(current) + suffix;
          if (current >= target) clearInterval(timer);
        }, 16);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.cssText = `
    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
    background: ${type === 'success' ? 'var(--gradient-accent)' : '#ef4444'};
    color: #fff; padding: 14px 28px; border-radius: 30px;
    font-weight: 600; font-size: 0.9rem; z-index: 9999;
    box-shadow: 0 8px 30px rgba(0,0,0,0.3);
    animation: fadeInUp 0.4s ease both;
    white-space: nowrap;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeInUp 0.4s ease reverse';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ============================================================
// SHIMMER LOADING EFFECT
// ============================================================
function initShimmerOnImages() {
  document.querySelectorAll('img').forEach(img => {
    if (!img.complete) {
      img.style.background = 'linear-gradient(90deg, var(--bg-secondary) 25%, var(--border-color) 50%, var(--bg-secondary) 75%)';
      img.style.backgroundSize = '200% 100%';
      img.style.animation = 'shimmer 1.5s ease-in-out infinite';
      img.addEventListener('load', () => {
        img.style.background = '';
        img.style.animation = '';
      });
    }
  });
}

// ============================================================
// CURSOR SPARKLE TRAIL
// ============================================================
function initSparkleTrail() {
  document.addEventListener('mousemove', e => {
    if (Math.random() > 0.75) return; // Only spawn some sparkles
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
      position: fixed; pointer-events: none; z-index: 99997;
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--accent);
      left: ${e.clientX}px; top: ${e.clientY}px;
      transform: translate(-50%, -50%);
      opacity: 1;
      transition: opacity 0.6s ease, transform 0.6s ease;
    `;
    document.body.appendChild(sparkle);
    requestAnimationFrame(() => {
      sparkle.style.opacity = '0';
      sparkle.style.transform = `translate(${(Math.random()-0.5)*30 - 50}%, ${-Math.random()*30 - 50}%) scale(0)`;
    });
    setTimeout(() => sparkle.remove(), 700);
  });
}

// ============================================================
// INIT ALL
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCursor();
  initParticles();
  initNavbar();
  initOfferBanner();
  initSlots();
  initBooking();
  initGallery();
  initBeforeAfter();
  initChatbot();
  initScrollReveal();
  initSmoothScroll();
  initServiceBooking();
  initCounters();
  initShimmerOnImages();
  initSparkleTrail();
});
