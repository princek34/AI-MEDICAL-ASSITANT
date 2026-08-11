/* ==========================================================================
   AI MEDICAL ASSISTANT — SITE SCRIPT
   ========================================================================== */
(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------- Theme toggle ---------------- */
    const themeBtn = document.getElementById('themeBtn');
    const root = document.documentElement;
    const THEME_KEY = 'ai-medical-theme';

    function applyTheme(theme) {
        if (theme === 'dark') {
            root.setAttribute('data-theme', 'dark');
            themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
            themeBtn.setAttribute('aria-pressed', 'true');
        } else {
            root.removeAttribute('data-theme');
            themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            themeBtn.setAttribute('aria-pressed', 'false');
        }
    }

    const savedTheme = localStorage.getItem(THEME_KEY)
        || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme);

    themeBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
    });

    /* ---------------- Mobile navigation ---------------- */
    const menuBtn = document.getElementById('menuBtn');
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-links a');

    function closeMenu() {
        navbar.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        document.body.style.overflow = '';
    }

    menuBtn.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menuBtn.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navLinks.forEach(link => link.addEventListener('click', closeMenu));

    /* ---------------- Header scroll state ---------------- */
    const header = document.getElementById('siteHeader');
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------------- Active nav link on scroll ---------------- */
    const sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window && sections.length) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
                });
            });
        }, { rootMargin: '-40% 0px -50% 0px' });

        sections.forEach(section => spy.observe(section));
    }

    /* ---------------- Animated stat counters ---------------- */
    const counters = document.querySelectorAll('[data-count]');
    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        if (prefersReducedMotion) { el.textContent = target + suffix; return; }

        const duration = 1400;
        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window && counters.length) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });
        counters.forEach(el => counterObserver.observe(el));
    } else {
        counters.forEach(animateCounter);
    }

    /* ---------------- Contact form (front-end only) ---------------- */
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            formStatus.textContent = `Thanks — we'll reply within one business day.`;
            contactForm.reset();
        });
    }

    /* ---------------- Newsletter form (front-end only) ---------------- */
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input');
            input.value = '';
            input.placeholder = 'Subscribed — welcome!';
        });
    }

    /* ---------------- Back to top visibility ---------------- */
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        const toggleBackToTop = () => backToTop.style.opacity = window.scrollY > 600 ? '1' : '0';
        document.addEventListener('scroll', toggleBackToTop, { passive: true });
        toggleBackToTop();
    }

    /* ---------------- Hero search (front-end only) ---------------- */
    const searchForm = document.querySelector('.search-box');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            document.querySelector('#services').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }
})();