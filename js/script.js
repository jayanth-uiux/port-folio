/* =========================================================
   JAYANTH R | PORTFOLIO SCRIPT (vanilla JavaScript)

   What is in this file
   1.  Setup and small helpers
   2.  Glitch icons (adds the coloured copies)
   3.  Dark / light theme toggle
   4.  Mobile menu (hamburger)
   5.  Header shadow + back-to-top button
   6.  Active navigation link
   7.  Typing animation
   8.  Scroll reveal animation
   9.  Skills (bars + remove button)
   10. Achievement filter
   11. Project cards (Details button)
   12. Certificate preview window
   13. Placeholder links
   14. Contact form validation
   ========================================================= */


/* ---------- 1. SETUP AND SMALL HELPERS ---------- */

// Tell the CSS that JavaScript is running (used by the reveal animation)
document.documentElement.classList.add('js');

// Shortcuts so the code below is shorter to read
const $  = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

// Small popup message at the bottom of the screen
const toastBox = $('#toast');
let toastTimer;
function showToast(message) {
  toastBox.textContent = message;
  toastBox.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove('show'), 3000);
}

// Footer year
$('#year').textContent = new Date().getFullYear();


/* ---------- 2. GLITCH ICONS ----------
   For every <svg class="glitch-icon"> we:
   1. wrap it in a <span class="glitch-wrap">
   2. add two copies of the icon on top (layer-a magenta, layer-b violet)
   The CSS then shakes those copies to create the glitch effect. */
function makeGlitchIcons() {
  $$('svg.glitch-icon').forEach((icon) => {
    const wrap = document.createElement('span');
    wrap.className = 'glitch-wrap';
    // Give every icon a different start time so they do not all glitch together
    wrap.style.setProperty('--glitch-delay', (Math.random() * 4).toFixed(2) + 's');

    icon.parentNode.insertBefore(wrap, icon);
    wrap.appendChild(icon);

    ['layer-a', 'layer-b'].forEach((layerClass) => {
      const copy = icon.cloneNode(true);
      copy.removeAttribute('id');
      copy.setAttribute('class', 'icon glitch-layer ' + layerClass + (icon.classList.contains('big') ? ' big' : ''));
      copy.setAttribute('aria-hidden', 'true');
      wrap.appendChild(copy);
    });
  });
}
makeGlitchIcons();


/* ---------- 3. DARK / LIGHT THEME ---------- */
const themeButton = $('#themeToggle');
const root = document.documentElement;

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  // Dark mode shows a sun (click to go light). Light mode shows a moon.
  const iconName = theme === 'dark' ? '#i-sun' : '#i-moon';
  $$('use', themeButton).forEach((u) => u.setAttribute('href', iconName));
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}

// Load the saved choice (if the browser allows saving)
let savedTheme = 'dark';
try { savedTheme = localStorage.getItem('portfolio-theme') || 'dark'; } catch (e) { /* saving not available */ }
applyTheme(savedTheme);

themeButton.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('portfolio-theme', next); } catch (e) { /* ignore */ }
});


/* ---------- 4. MOBILE MENU ---------- */
const hamburger = $('#hamburger');
const navLinks = $('#navLinks');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

hamburger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));

// Close the menu after choosing a link, or when pressing Escape
$$('.nav-link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });


/* ---------- 5. HEADER SHADOW + BACK-TO-TOP ---------- */
const header = $('#header');
const backTop = $('#backTop');

function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 10);
  backTop.classList.toggle('show', window.scrollY > 500);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


/* ---------- 6. ACTIVE NAVIGATION LINK ----------
   Watches each section. When one is in the middle of the screen,
   its link in the navbar gets the class "active". */
const sections = $$('main section[id]');
const navItems = $$('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach((section) => sectionObserver.observe(section));


/* ---------- 7. TYPING ANIMATION ----------
   Edit the words in this list to change what gets typed. */
const typingWords = ['Aspiring Developer', 'Problem Solver', 'Lifelong Learner', 'Future Software Engineer'];
const typingTarget = $('#typing');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  const word = typingWords[wordIndex];
  charIndex += deleting ? -1 : 1;
  typingTarget.textContent = word.substring(0, charIndex);

  let delay = deleting ? 45 : 90;
  if (!deleting && charIndex === word.length) { deleting = true; delay = 1400; }       // pause when the word is complete
  else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % typingWords.length; delay = 400; }

  setTimeout(typeLoop, delay);
}
if (reduceMotion) { typingTarget.textContent = typingWords[0]; } else { typeLoop(); }


/* ---------- 8. SCROLL REVEAL ---------- */
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);   // reveal once only
    }
  });
}, { threshold: 0.12 });

$$('.reveal').forEach((el) => revealObserver.observe(el));


/* ---------- 9. SKILLS ---------- */
// Fill each bar to its data-level when its card scrolls into view
const skillObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      $$('.skill-item', entry.target).forEach((item) => {
        $('.bar-fill', item).style.width = item.dataset.level + '%';
      });
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
$$('.skill-card').forEach((card) => skillObserver.observe(card));

// Remove button: hides a skill you have not learned yet
document.addEventListener('click', (e) => {
  const button = e.target.closest('.skill-remove');
  if (!button) return;

  const item = button.closest('.skill-item');
  const card = button.closest('.skill-card');
  item.classList.add('removing');
  setTimeout(() => {
    item.remove();
    // If a card has no skills left, remove the empty card too
    if ($$('.skill-item', card).length === 0) card.remove();
  }, 300);
});


/* ---------- 10. ACHIEVEMENT FILTER ---------- */
const filterButtons = $$('.filter-btn');
const achievementCards = $$('.ach-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;

    filterButtons.forEach((b) => b.classList.toggle('active', b === button));
    achievementCards.forEach((card) => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !show);
    });
  });
});


/* ---------- 11. PROJECT CARDS ---------- */
// The "Details" button opens and closes extra text on the card
$$('.toggle-more').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.project-card');
    const isOpen = card.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
    button.textContent = isOpen ? 'Hide' : 'Details';
  });
});


/* ---------- 12. CERTIFICATE PREVIEW ---------- */
const modal = $('#certModal');
const modalTitle = $('#certTitle');
const modalMeta = $('#certMeta');
const modalImage = $('#certImage');
const modalClose = $('#certClose');
let lastFocused = null;

function openCertificate(button) {
  lastFocused = button;
  modalTitle.textContent = button.dataset.title;
  modalMeta.textContent = button.dataset.issuer + ' \u00B7 ' + button.dataset.date;

  modalImage.innerHTML = '';
  if (button.dataset.image) {
    // Real certificate image
    const img = document.createElement('img');
    img.src = button.dataset.image;
    img.alt = 'Certificate: ' + button.dataset.title;
    modalImage.appendChild(img);
  } else {
    // No image yet: show a clear placeholder message
    modalImage.textContent = 'Sample placeholder. Add your certificate image path to data-image in index.html.';
  }

  modal.hidden = false;
  modalClose.focus();
}

function closeCertificate() {
  modal.hidden = true;
  if (lastFocused) lastFocused.focus();
}

$$('.cert-view').forEach((button) => button.addEventListener('click', () => openCertificate(button)));
modalClose.addEventListener('click', closeCertificate);
modal.addEventListener('click', (e) => { if (e.target === modal) closeCertificate(); });   // click outside the box
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeCertificate(); });


/* ---------- 13. PLACEHOLDER LINKS ----------
   Links with href="#" and class "placeholder-link" do not go anywhere yet.
   Instead of jumping to the top, they show a helpful message.
   Once you add a real URL, they work normally. */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a.placeholder-link');
  if (link && link.getAttribute('href') === '#') {
    e.preventDefault();
    showToast('This link is a placeholder. Add your real URL in index.html.');
  }
});


/* ---------- 14. CONTACT FORM VALIDATION ----------
   There is no server, so this form cannot send messages by itself.
   It checks the fields, then opens the visitor's email app with the
   message filled in (a "mailto:" link). */
const form = $('#contactForm');
const status = $('#formStatus');

function setError(fieldId, message) {
  const input = $('#' + fieldId);
  $('#' + fieldId + 'Error').textContent = message;
  input.closest('.field').classList.toggle('invalid', message !== '');
  input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
  return message === '';   // true when this field is valid
}

function validateForm() {
  const name = $('#name').value.trim();
  const email = $('#email').value.trim();
  const subject = $('#subject').value.trim();
  const message = $('#message').value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const okName = setError('name', name.length < 2 ? 'Please enter your name (at least 2 letters).' : '');
  const okEmail = setError('email', !emailPattern.test(email) ? 'Please enter a valid email address.' : '');
  const okSubject = setError('subject', subject.length < 3 ? 'Please add a short subject.' : '');
  const okMessage = setError('message', message.length < 10 ? 'Your message should be at least 10 characters.' : '');

  return okName && okEmail && okSubject && okMessage;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  status.textContent = '';

  if (!validateForm()) {
    status.textContent = 'Please fix the highlighted fields.';
    return;
  }

  // Build a mailto link using the email address shown in the contact section
  const myEmail = $('#emailLink').textContent.trim();
  const body = 'Name: ' + $('#name').value.trim() +
               '\nEmail: ' + $('#email').value.trim() +
               '\n\n' + $('#message').value.trim();
  const mailto = 'mailto:' + myEmail +
                 '?subject=' + encodeURIComponent($('#subject').value.trim()) +
                 '&body=' + encodeURIComponent(body);

  status.textContent = 'Form checked. Opening your email app. Nothing is sent until you press Send there.';
  window.location.href = mailto;
});

// Clear an error as soon as the visitor starts fixing the field
['name', 'email', 'subject', 'message'].forEach((id) => {
  $('#' + id).addEventListener('input', () => setError(id, ''));
});
