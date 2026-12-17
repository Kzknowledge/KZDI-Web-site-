import { createIcons, Menu, BookOpen, Brain, Rocket, Award, BrainCircuit, Trophy, Bot, Code2, Languages, TrendingUp, LayoutDashboard, Users, Network, FileText, Linkedin, Mail, Twitter, Youtube, Music2 } from "lucide";

const iconSet = { Menu, BookOpen, Brain, Rocket, Award, BrainCircuit, Trophy, Bot, Code2, Languages, TrendingUp, LayoutDashboard, Users, Network, FileText, Linkedin, Mail, Twitter, Youtube, Music2 };

// Hydrate icons in small idle-time units instead of replacing every SVG in a
// newly visible section in one long synchronous task.
const pendingIconRoots = [];
const queuedIcons = new WeakSet();
let iconWorkScheduled = false;
const hydrateOneIcon = () => {
  const icon = pendingIconRoots.shift();
  if (!icon?.isConnected || !icon.hasAttribute('data-lucide')) return;
  createIcons({ icons: iconSet, root: icon });
};
const scheduleIconWork = () => {
  if (iconWorkScheduled || pendingIconRoots.length === 0) return;
  iconWorkScheduled = true;
  const run = deadline => {
    iconWorkScheduled = false;
    let count = 0;
    while (pendingIconRoots.length && count < 2 && (!deadline || deadline.timeRemaining() > 5)) {
      hydrateOneIcon();
      count += 1;
    }
    if (pendingIconRoots.length) scheduleIconWork();
  };
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(run, { timeout: 900 });
  } else {
    window.requestAnimationFrame(() => run(null));
  }
};
const queueIcons = root => {
  if (!root) return;
  root.querySelectorAll('[data-lucide]').forEach(icon => {
    if (!queuedIcons.has(icon)) {
      queuedIcons.add(icon);
      pendingIconRoots.push(icon);
    }
  });
  scheduleIconWork();
};

const navRoot = document.getElementById('nav');
const heroRoot = document.querySelector('main > section:first-child');
queueIcons(navRoot);
queueIcons(heroRoot);

if ('IntersectionObserver' in window) {
  const iconObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        queueIcons(entry.target);
        iconObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '160px 0px' });

  document.querySelectorAll('main section').forEach(section => {
    if (section !== heroRoot && section.querySelector('[data-lucide]')) iconObserver.observe(section);
  });
} else {
  document.querySelectorAll('main section').forEach(queueIcons);
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .08, rootMargin: '0px 0px -30px 0px' });
  revealItems.forEach(element => revealObserver.observe(element));
} else {
  revealItems.forEach(element => element.classList.add('visible'));
}

const menuToggle = document.getElementById('mobileMenuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const setMenuOpen = open => {
  mobileMenu.classList.toggle('open', open);
  mobileMenu.hidden = !open;
  mobileMenu.inert = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
};
setMenuOpen(false);
menuToggle.addEventListener('click', () => setMenuOpen(!mobileMenu.classList.contains('open')));
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenuOpen(false);
});
document.addEventListener('pointerdown', event => {
  if (!mobileMenu.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
});
const closeMenuForDesktop = () => {
  if (window.matchMedia('(min-width: 768px)').matches) setMenuOpen(false);
};
window.addEventListener('resize', closeMenuForDesktop, { passive: true });
window.addEventListener('orientationchange', () => setMenuOpen(false), { passive: true });
window.addEventListener('pageshow', () => {
  setMenuOpen(false);
  closeMenuForDesktop();
});

const nav = document.getElementById('nav');
let navUpdateFrame = 0;
window.addEventListener('scroll', () => {
  if (navUpdateFrame) return;
  navUpdateFrame = requestAnimationFrame(() => {
    nav.style.boxShadow = window.scrollY > 60 ? '0 8px 35px rgba(0,0,0,.25)' : 'none';
    navUpdateFrame = 0;
  });
}, { passive: true });

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');
let activeEvidenceButton = null;
let imageRequestId = 0;

const closeLightbox = () => {
  imageRequestId += 1;
  lightbox.classList.remove('open');
  lightboxImage.removeAttribute('src');
  if (activeEvidenceButton?.isConnected) activeEvidenceButton.focus({ preventScroll: true });
  activeEvidenceButton = null;
};

document.querySelectorAll('[data-lightbox]').forEach(button => {
  button.addEventListener('click', () => {
    activeEvidenceButton = button;
    const requestId = ++imageRequestId;
    const imageUrl = button.dataset.lightbox;
    lightboxImage.alt = button.querySelector('img')?.alt || 'Evidence image';
    lightboxImage.decoding = 'async';
    lightbox.classList.add('open');
    lightboxClose.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (requestId !== imageRequestId || !lightbox.classList.contains('open')) return;
      lightboxImage.src = imageUrl;
    });
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});
