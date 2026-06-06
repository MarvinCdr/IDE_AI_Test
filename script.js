/* ========================================
   UTILITIES
======================================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 900px)').matches;

/* ========================================
   LOADER
======================================== */
document.body.style.overflow = 'hidden';
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
        document.body.style.overflow = '';
    }, 1200);
});

/* ========================================
   MOBILE MENU
======================================== */
const navToggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
if (navToggle && mobileMenu) {
    const toggleMenu = (open) => {
        navToggle.classList.toggle('open', open);
        mobileMenu.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
        document.body.style.overflow = open ? 'hidden' : '';
    };
    navToggle.addEventListener('click', () => {
        toggleMenu(!mobileMenu.classList.contains('open'));
    });
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => toggleMenu(false));
    });
}

/* ========================================
   CUSTOM CURSOR (instant dot, eased ring via RAF)
======================================== */
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;
let cursorActive = false;

if (!isMobile) {
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        // Dot snaps INSTANTLY (no RAF batching) — feels native
        cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        if (!cursorActive) {
            cursorActive = true;
            requestAnimationFrame(animateRing);
        }
    }, { passive: true });

    function animateRing() {
        const dx = mouseX - ringX;
        const dy = mouseY - ringY;
        ringX += dx * 0.55;
        ringY += dy * 0.55;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            requestAnimationFrame(animateRing);
        } else {
            cursorActive = false;
        }
    }

    document.querySelectorAll('a, button, .btn, .skill-card, .mini-card, .timeline-card, .nav-link, .contact-mail').forEach(el => {
        el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
    });
}

/* ========================================
   SCROLL PROGRESS + NAV + ACTIVE LINK (RAF-throttled)
======================================== */
const scrollProgress = document.querySelector('.scroll-progress');
const nav = document.querySelector('.nav');
const sectionEls = Array.from(document.querySelectorAll('section[id]'));
const navLinks = document.querySelectorAll('.nav-link');
let lastScroll = 0;
let lastActive = '';
let scrollTicking = false;

function updateScrollState() {
    scrollTicking = false;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;

    if (scrollTop > lastScroll && scrollTop > 200) {
        nav.classList.add('hidden');
    } else {
        nav.classList.remove('hidden');
    }
    lastScroll = scrollTop;

    let current = '';
    for (let i = sectionEls.length - 1; i >= 0; i--) {
        if (scrollTop >= sectionEls[i].offsetTop - 120) {
            current = sectionEls[i].id;
            break;
        }
    }
    if (current !== lastActive) {
        lastActive = current;
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    }
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollState);
    }
}, { passive: true });

/* ========================================
   TYPING EFFECT
======================================== */
const phrases = [
    'Frontend Developer',
    'UI Designer Avanzado',
    'Estudiante de Ingeniería',
    'Freelancer apasionado',
    'Especialista en animaciones',
    'Creative Coder · UI/UX'
];

const typingEl = document.getElementById('typing');
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function type() {
    const current = phrases[phraseIndex];
    if (isDeleting) {
        typingEl.textContent = current.substring(0, --charIndex);
    } else {
        typingEl.textContent = current.substring(0, ++charIndex);
    }

    let speed = isDeleting ? 30 : 70;

    if (!isDeleting && charIndex === current.length) {
        speed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 400;
    }

    setTimeout(type, speed);
}
setTimeout(type, 2000);

/* ========================================
   COUNT UP STATS
======================================== */
const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 40));
        const interval = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(interval);
            }
            el.textContent = current;
        }, 40);
        countObserver.unobserve(el);
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => countObserver.observe(el));

/* ========================================
   SPLIT TEXT (for section titles)
======================================== */
document.querySelectorAll('.split-text').forEach(el => {
    const html = el.innerHTML;
    const lines = html.split('<br>');
    el.innerHTML = lines.map(line => {
        return line.split(/(\s+)/).map(part => {
            if (/^\s+$/.test(part)) return part;
            return `<span class="word-wrap" style="display:inline-block;overflow:hidden;vertical-align:bottom;"><span class="word">${part}</span></span>`;
        }).join('');
    }).join('<br>');
});

/* ========================================
   REVEAL ON SCROLL
======================================== */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        const words = entry.target.querySelectorAll('.word');
        words.forEach((word, i) => {
            word.style.transitionDelay = `${i * 60}ms`;
        });
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal, .split-text, .timeline-item, .education-card').forEach(el => {
    revealObserver.observe(el);
});

/* ========================================
   SKILL BARS
======================================== */
const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const fill = entry.target.querySelector('.skill-fill');
        const pct = fill.dataset.fill;
        setTimeout(() => {
            fill.style.width = `${pct}%`;
        }, 100);
        skillObserver.unobserve(entry.target);
    });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-card').forEach(card => {
    skillObserver.observe(card);
});

/* ========================================
   MAGNETIC BUTTONS (lightweight, only on hero CTAs)
======================================== */
if (!isMobile && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach(el => {
        let rect = null;
        let pending = false;
        let lx = 0, ly = 0;

        function apply() {
            pending = false;
            el.style.transform = `translate3d(${lx * 0.2}px, ${ly * 0.3}px, 0)`;
        }

        el.addEventListener('mouseenter', () => {
            rect = el.getBoundingClientRect();
        }, { passive: true });

        el.addEventListener('mousemove', (e) => {
            if (!rect) return;
            lx = e.clientX - rect.left - rect.width / 2;
            ly = e.clientY - rect.top - rect.height / 2;
            if (!pending) {
                pending = true;
                requestAnimationFrame(apply);
            }
        }, { passive: true });

        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
            rect = null;
        }, { passive: true });
    });
}

/* ========================================
   SMOOTH SCROLL ANCHORS
======================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

/* ========================================
   PARTICLES CANVAS (optimized, viewport-aware)
======================================== */
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d', { alpha: true });

const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
let cw = 0, ch = 0;

function resizeCanvas() {
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();

let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
});

const PARTICLE_COUNT = isMobile ? 0 : 14;
const CONNECT_DIST = 140;
const CONNECT_DIST_SQ = CONNECT_DIST * CONNECT_DIST;
const particles = [];

for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.5 + 0.5,
        o: Math.random() * 0.5 + 0.1
    });
}

let particlesRunning = true;
let scrollingNow = false;
let scrollEndTimer;
let lastParticleFrame = 0;
const PARTICLE_FRAME_INTERVAL = 1000 / 30;

window.addEventListener('scroll', () => {
    scrollingNow = true;
    clearTimeout(scrollEndTimer);
    scrollEndTimer = setTimeout(() => { scrollingNow = false; }, 150);
}, { passive: true });

function animateParticles(now) {
    if (!particlesRunning) return;
    requestAnimationFrame(animateParticles);

    if (scrollingNow) return;
    if (now - lastParticleFrame < PARTICLE_FRAME_INTERVAL) return;
    lastParticleFrame = now;

    ctx.clearRect(0, 0, cw, ch);

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx = -p.vx;
        if (p.y < 0 || p.y > ch) p.vy = -p.vy;
    }

    ctx.fillStyle = 'rgba(196, 181, 253, 0.4)';
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.globalAlpha = p.o;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = 'rgba(196, 181, 253, 0.15)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
            const b = particles[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < CONNECT_DIST_SQ) {
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
            }
        }
    }
    ctx.stroke();
}

if (!prefersReducedMotion && PARTICLE_COUNT > 0) {
    requestAnimationFrame(animateParticles);
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        particlesRunning = false;
    } else if (!prefersReducedMotion) {
        particlesRunning = true;
        requestAnimationFrame(animateParticles);
    }
});

/* ========================================
   CONSOLE FLOURISH
======================================== */
console.log('%cHola 👋', 'font-size:24px;color:#f0abfc;font-weight:bold;');
console.log('%cMarvin González Rojas · Frontend Developer', 'font-size:14px;color:#c4b5fd;');
console.log('%c¿Te interesa el código? Hablemos: marvin.gl@gmail.com', 'font-size:12px;color:#67e8f9;');
