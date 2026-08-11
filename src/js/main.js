import '../styles/main.scss';

const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches;

/* ============================================================
   INITIAL PAGE VISIBILITY
   Replaces GSAP's body autoAlpha for better performance
============================================================ */

function showPage() {
    document.body.style.opacity = '1';
    document.body.style.visibility = 'visible';
}

/* ============================================================
   THEME SYSTEM
============================================================ */

function initTheme() {
    const themeBtn = document.getElementById('themeBtn');

    if (!themeBtn) return;

    const icon = themeBtn.querySelector('i');

    // Get saved theme
    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem('ai-medical-theme');
    } catch {
        // localStorage may be unavailable
    }

    // Detect system preference
    const systemTheme = window.matchMedia(
        '(prefers-color-scheme: light)'
    ).matches
        ? 'light'
        : 'dark';

    const initialTheme = savedTheme || systemTheme;

    applyTheme(initialTheme);

    /* --------------------------------------------------------
       Theme toggle
    -------------------------------------------------------- */

    themeBtn.addEventListener('click', () => {
        const currentTheme =
            document.body.dataset.theme || 'dark';

        const nextTheme =
            currentTheme === 'dark'
                ? 'light'
                : 'dark';

        applyTheme(nextTheme);
    });

    /* --------------------------------------------------------
       Apply theme
    -------------------------------------------------------- */

    function applyTheme(theme) {
        document.body.dataset.theme = theme;

        try {
            localStorage.setItem(
                'ai-medical-theme',
                theme
            );
        } catch {
            // Ignore storage errors
        }

        const isDark = theme === 'dark';

        themeBtn.setAttribute(
            'aria-label',
            isDark
                ? 'Switch to light mode'
                : 'Switch to dark mode'
        );

        themeBtn.setAttribute(
            'aria-pressed',
            isDark ? 'true' : 'false'
        );

        if (icon) {
            icon.className = isDark
                ? 'fa-solid fa-sun'
                : 'fa-solid fa-moon';
        }
    }
}

/* ============================================================
   LENIS SMOOTH SCROLL
   Loaded only after the initial page becomes interactive
============================================================ */

async function initSmoothScroll() {
    // Don't load Lenis when reduced motion is enabled
    if (prefersReducedMotion) return;

    // Don't initialize twice
    if (window.__lenis) return;

    try {
        const { default: Lenis } = await import('lenis');

        const lenis = new Lenis({
            duration: 1.1,
            smoothWheel: true,
            autoRaf: true
        });

        window.__lenis = lenis;
    } catch (error) {
        console.warn(
            'Lenis smooth scrolling could not be initialized.',
            error
        );
    }
}

/* ============================================================
   IDLE TASK
   Start non-critical features after initial rendering
============================================================ */

function scheduleSmoothScroll() {
    if (prefersReducedMotion) return;

    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(
            () => {
                initSmoothScroll();
            },
            {
                timeout: 1500
            }
        );
    } else {
        setTimeout(() => {
            initSmoothScroll();
        }, 300);
    }
}

/* ============================================================
   APPLICATION INITIALIZATION
============================================================ */

function initApp() {
    // Make page visible without loading GSAP
    showPage();

    // Initialize theme immediately
    initTheme();

    // Load smooth scrolling after critical rendering
    scheduleSmoothScroll();
}

/* ============================================================
   START APPLICATION
============================================================ */

initApp();