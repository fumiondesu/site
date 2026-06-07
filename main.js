// ─────────────────────────────────────────────────────────
//  MAIN.JS  — single DOMContentLoaded, no CSS/JS conflicts
// ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

    /* ── 1. THEME ─────────────────────────────────────── */
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme',
                document.body.classList.contains('dark-mode') ? 'dark' : 'light');
        });
    }
    setTimeout(function () { document.body.classList.remove('preload'); }, 100);

    /* ── 2. STICKY HEADER ─────────────────────────────── */
    var header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', function () {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }, { passive: true });
    }

    /* ── 3. MOBILE HAMBURGER ──────────────────────────── */
    var hamburger = document.querySelector('.hamburger');
    var mobileNav = document.querySelector('.nav-links');
    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', function () {
            var open = mobileNav.classList.toggle('active');
            var spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
            spans[1].style.opacity   = open ? '0' : '';
            spans[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
        });
    }

    /* ── 4. SPA ROUTER ────────────────────────────────── */
    var spaPages = document.querySelectorAll('.spa-page');
    if (!spaPages.length) return; // not on index.html — stop here

    // JS owns display completely; reset any CSS/HTML inline leftovers
    spaPages.forEach(function (p) {
        var isActive = p.classList.contains('active');
        p.style.display = isActive ? 'block' : 'none';
        p.style.opacity  = isActive ? '1' : '';
    });

    var FADE      = 280;         // ms
    var busy      = false;
    var allLinks  = document.querySelectorAll('a[data-page]');

    function goTo(id, clickedEl) {
        var target  = document.getElementById(id);
        var current = document.querySelector('.spa-page.active');
        var scrollId = clickedEl ? clickedEl.getAttribute('data-scroll') : null;

        if (!target) return;

        // ── close mobile menu ──────────────────────────
        if (mobileNav && mobileNav.classList.contains('active')) {
            mobileNav.classList.remove('active');
            if (hamburger) {
                var spans = hamburger.querySelectorAll('span');
                spans[0].style.transform = '';
                spans[1].style.opacity   = '';
                spans[2].style.transform = '';
            }
        }

        if (target === current) {
            if (scrollId) {
                var sec = document.getElementById(scrollId);
                if (sec) {
                    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    setTimeout(checkReveal, 300);
                }
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            // Update active nav
            document.querySelectorAll('.nav-links a[data-page]').forEach(function (a) {
                a.classList.toggle('active', a.getAttribute('data-page') === id && a.getAttribute('data-scroll') === scrollId);
            });
            return;
        }

        if (busy) return;
        busy = true;

        // ── nav highlight ──────────────────────────────
        document.querySelectorAll('.nav-links a[data-page]').forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('data-page') === id && a.getAttribute('data-scroll') === scrollId);
        });

        function showTarget() {
            // hide all pages
            spaPages.forEach(function (p) {
                p.classList.remove('active');
                p.style.display  = 'none';
                p.style.opacity  = '';
                p.style.transform = '';
                p.style.transition = '';
            });

            if (!scrollId) {
                window.scrollTo(0, 0);
            }

            // reset scroll-reveals in target
            target.querySelectorAll('.reveal').forEach(function (el) {
                el.classList.remove('active');
            });

            // show target invisible
            target.classList.add('active');
            target.style.display   = 'block';
            target.style.opacity   = '0';
            target.style.transform = 'translateY(14px)';
            target.style.transition = 'none';

            // double-rAF: browser commits invisible state, then we transition in
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    target.style.transition = 'opacity ' + FADE + 'ms ease, transform ' + FADE + 'ms ease';
                    target.style.opacity    = '1';
                    target.style.transform  = 'translateY(0)';

                    setTimeout(function () {
                        target.style.transition = '';
                        target.style.opacity    = '';
                        target.style.transform  = '';
                        busy = false;

                        if (scrollId) {
                            var sec = document.getElementById(scrollId);
                            if (sec) {
                                sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                setTimeout(checkReveal, 300);
                            } else {
                                checkReveal();
                            }
                        } else {
                            checkReveal();
                        }
                    }, FADE + 60);
                });
            });
        }

        if (current) {
            var outMs = Math.round(FADE * 0.55);
            current.style.transition = 'opacity ' + outMs + 'ms ease';
            current.style.opacity    = '0';
            setTimeout(showTarget, outMs);
        } else {
            showTarget();
        }
    }

    allLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            goTo(this.getAttribute('data-page'), this);
        });
    });

    /* ── 5. SCROLL REVEAL ─────────────────────────────── */
    document.querySelectorAll(
        'section:not(.hero):not(.page-header), ' +
        '.portfolio-card, .home-portfolio-item, .offering-box'
    ).forEach(function (el) { el.classList.add('reveal'); });

    function checkReveal() {
        var activePage = document.querySelector('.spa-page.active');
        if (!activePage) return;
        activePage.querySelectorAll('.reveal:not(.active)').forEach(function (el) {
            if (el.getBoundingClientRect().top < window.innerHeight - 60) {
                el.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', checkReveal, { passive: true });
    checkReveal();
    window.checkReveal = checkReveal;

    /* ── 6. SCROLL RESTORE ────────────────────────────── */
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

});


function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    // Clear old if any
    container.innerHTML = '';

    // Create leaves
    for (let i = 0; i < 5; i++) {
        let wrapper = document.createElement('div');
        wrapper.className = 'leaf-wrapper';
        wrapper.style.left = (Math.random() * 120 - 10) + 'vw';
        
        let leaf = document.createElement('div');
        leaf.className = 'leaf';
        let size = Math.random() * 10 + 15;
        leaf.style.width = size + 'px';
        leaf.style.height = size + 'px';
        
        // Randomize colors (hue shift)
        let hue = Math.random() * 80 - 40; // -40 to 40
        leaf.style.filter = `hue-rotate(${hue}deg)`;
        
        wrapper.style.animationDuration = (Math.random() * 5 + 8) + 's';
        wrapper.style.animationDelay = (Math.random() * 5) + 's';
        
        leaf.style.animationDuration = (Math.random() * 1.5 + 1.5) + 's';
        
        // Randomize swirl direction by flipping horizontally randomly
        if (Math.random() > 0.5) {
            leaf.style.animationDirection = 'reverse';
        }
        
        wrapper.appendChild(leaf);
        container.appendChild(wrapper);
    }

    // Create shooting stars
    for (let i = 0; i < 5; i++) {
        let star = document.createElement('div');
        star.className = 'shooting-star';
        // Spawn all over the screen, not just top right
        star.style.left = (Math.random() * 150 - 20) + 'vw'; 
        star.style.top = (Math.random() * 150 - 50) + 'vh';
        star.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        star.style.animationDelay = (Math.random() * 3) + 's';
        container.appendChild(star);
    }
}

document.addEventListener('DOMContentLoaded', initParticles);
