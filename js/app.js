// ===== PRELOADER =====
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const app = document.getElementById('app');
    const glitchEl = preloader.querySelector('.glitch');

    const texts = ['Chebishh', 'ЧБШ'];
    let index = 0;

    const interval = setInterval(() => {
        const txt = texts[index % texts.length];
        glitchEl.textContent = txt;
        glitchEl.setAttribute('data-text', txt);
        index++;
    }, 280);

    setTimeout(() => {
        clearInterval(interval);
        preloader.classList.add('hidden');
        app.classList.remove('hidden');

        handleNavbarScroll();

        setTimeout(() => {
            document.querySelectorAll('.reveal').forEach(el => {
                el.classList.add('visible');
            });
        }, 120);
    }, 2600);
});

// ===== NAVBAR ON SCROLL =====
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}
window.addEventListener('scroll', handleNavbarScroll, { passive: true });

// ===== I18N INIT =====
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await i18n.init();
    } catch (e) {
        console.warn('[i18n] init failed:', e);
    }

    document.querySelectorAll('.lang-option').forEach(el => {
        el.addEventListener('click', () => {
            i18n.setLanguage(el.dataset.lang);
        });
    });

    initStack();
    initProjects();
    initArtCarousel();
});

// ===== STACK PILLS =====
function initStack() {
    const list = document.getElementById('stack-list');
    if (!list) return;

    const pills = list.querySelectorAll('.stack-pill');
    const commentCard = document.getElementById('stack-comment');
    const commentTitle = document.getElementById('stack-comment-title');
    const commentText = document.getElementById('stack-comment-text');

    if (!pills.length || !commentTitle || !commentText) return;

    function applyTranslations() {
        if (typeof i18n !== 'undefined' && typeof i18n.apply === 'function') {
            i18n.apply();
        }
    }

    function selectPill(btn) {
        pills.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');

        const key = btn.dataset.stack;
        commentTitle.setAttribute('data-i18n', `stack.${key}.label`);
        commentText.setAttribute('data-i18n', `stack.${key}.desc`);

        applyTranslations();

        if (commentCard) {
            commentCard.classList.remove('flash');
            void commentCard.offsetWidth; // рестарт анимации
            commentCard.classList.add('flash');
        }
    }

    pills.forEach(btn => {
        btn.addEventListener('click', () => selectPill(btn));
    });
}

// ===== PROJECTS TABS =====
function initProjects() {
    const nav = document.getElementById('projects-nav');
    if (!nav) return;

    const tabs = nav.querySelectorAll('.project-tab');
    const detail = document.getElementById('project-detail');
    const detailIcon = document.getElementById('project-detail-icon');
    const detailTitle = document.getElementById('project-detail-title');
    const detailDesc = document.getElementById('project-detail-desc');
    const linkGroups = document.querySelectorAll('.project-links-group');

    if (!tabs.length || !detailTitle || !detailDesc) return;

    function applyTranslations() {
        if (typeof i18n !== 'undefined' && typeof i18n.apply === 'function') {
            i18n.apply();
        }
    }

    function selectProject(btn) {
        tabs.forEach(t => t.classList.remove('active'));
        btn.classList.add('active');

        const key = btn.dataset.project;
        const icon = btn.dataset.icon;

        if (detailIcon && icon) detailIcon.src = icon;

        detailTitle.setAttribute('data-i18n', `projects.${key}.label`);
        detailDesc.setAttribute('data-i18n', `projects.${key}.desc`);

        linkGroups.forEach(group => {
            group.classList.toggle('active', group.dataset.links === key);
        });

        applyTranslations();

        if (detail) {
            detail.classList.remove('flash');
            void detail.offsetWidth;
            detail.classList.add('flash');
        }
    }

    tabs.forEach(btn => {
        btn.addEventListener('click', () => selectProject(btn));
    });
}

// ===== ART CAROUSEL (auto-load by ID) =====
async function initArtCarousel() {
    const carousel = document.getElementById('art-carousel');
    if (!carousel) return;

    const stage = document.getElementById('art-stage');
    const img = document.getElementById('art-image');
    const loading = document.getElementById('art-loading');
    const prevBtn = document.getElementById('art-prev');
    const nextBtn = document.getElementById('art-next');
    const counter = document.getElementById('art-counter');
    const captionTitle = document.getElementById('art-caption-title');
    const captionDesc = document.getElementById('art-caption-desc');

    if (!stage || !img || !loading) return;

    const MAX_ID = 60;
    const MISS_LIMIT = 3;
    const arts = [];

    loading.textContent = t('art.loading', 'Загрузка…');
    loading.hidden = false;
    img.hidden = true;

    // Автозагрузка: перебираем ID, пока не наберём 3 промаха подряд
    let miss = 0;
    for (let id = 1; id <= MAX_ID && miss < MISS_LIMIT; id++) {
        try {
            const res = await fetch(`src/arts/${id}.json`, { cache: 'no-store' });
            if (!res.ok) throw new Error('not found');
            const data = await res.json();
            const imageName = data.image || `${id}.png`;
            arts.push({
                id,
                image: `src/arts/${imageName}`,
                title: data.title || `#${id}`,
                desc: data.desc || data.description || ''
            });
            miss = 0;
        } catch {
            miss++;
        }
    }

    // Порядок: по убыванию ID
    arts.sort((a, b) => b.id - a.id);

    if (!arts.length) {
        loading.textContent = t('art.empty', 'Пока нет артов');
        prevBtn.hidden = true;
        nextBtn.hidden = true;
        counter.hidden = true;
        return;
    }

    let index = 0;

    function getLang() {
        return (typeof i18n !== 'undefined' && i18n.currentLang) ? i18n.currentLang : 'ru';
    }

    function updateCaption() {
        const art = arts[index];
        if (!art) return;

        const lang = getLang();
        let desc = art.desc;
        if (desc && typeof desc === 'object') {
            desc = desc[lang] || desc.ru || desc.en || '';
        }

        captionTitle.textContent = art.title || `#${art.id}`;
        captionDesc.textContent = desc || '';
        counter.textContent = `${index + 1} / ${arts.length}`;
        img.alt = art.title || `Art ${art.id}`;
    }

    function render() {
        const art = arts[index];
        img.style.opacity = '0';
        img.onload = () => {
            img.style.opacity = '1';
        };
        img.src = art.image;
        img.hidden = false;
        loading.hidden = true;
        updateCaption();
    }

    function next() {
        index = (index + 1) % arts.length;
        render();
    }
    function prev() {
        index = (index - 1 + arts.length) % arts.length;
        render();
    }

    if (arts.length < 2) {
        prevBtn.hidden = true;
        nextBtn.hidden = true;
    } else {
        prevBtn.hidden = false;
        nextBtn.hidden = false;
    }

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    // Клавиатура
    carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { prev(); }
        if (e.key === 'ArrowRight') { next(); }
    });

    // Свайп
    let touchStartX = 0;
    stage.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
            dx < 0 ? next() : prev();
        }
    }, { passive: true });

    // Смена языка — обновляем только подпись
    document.addEventListener('i18n:changed', updateCaption);

    render();
}

// Мини-перевод для служебных надписей карусели
function t(key, fallback) {
    if (typeof i18n !== 'undefined' && i18n.translations && i18n.translations[key]) {
        return i18n.translations[key];
    }
    return fallback;
}

// ===== YEAR =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== LIGHTBOX =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

document.querySelectorAll('.art-card img').forEach(img => {
    img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightbox.classList.add('open');
    });
});

lightbox.addEventListener('click', () => {
    lightbox.classList.remove('open');
});

// ===== HERO PARALLAX (desktop only) =====
(() => {
    const hero = document.getElementById('hero');
    const avatarImg = document.querySelector('.hero-avatar-img');
    const heroText = document.querySelector('.hero-text');
    const heroSocials = document.querySelector('.hero-socials');

    if (!hero || !avatarImg || !heroText || !heroSocials) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const AVATAR_X = 22, AVATAR_Y = 16;
    const TEXT_X = 8, TEXT_Y = 6;
    const SOCIALS_X = 10, SOCIALS_Y = 7;
    const EASE = 0.09;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId = null;

    function tick() {
        currentX += (targetX - currentX) * EASE;
        currentY += (targetY - currentY) * EASE;

        avatarImg.style.transform =
            `translate3d(${(-currentX * AVATAR_X).toFixed(2)}px, ${(-currentY * AVATAR_Y).toFixed(2)}px, 0)`;
        heroText.style.transform =
            `translate3d(${(currentX * TEXT_X).toFixed(2)}px, ${(currentY * TEXT_Y).toFixed(2)}px, 0)`;
        heroSocials.style.transform =
            `translate3d(${(currentX * SOCIALS_X).toFixed(2)}px, ${(currentY * SOCIALS_Y).toFixed(2)}px, 0)`;

        if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
        }
    }

    function ensureTick() {
        if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function onHeroMove(e) {
        const rect = hero.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, x));
        targetY = Math.max(-1, Math.min(1, y));
        ensureTick();
    }

    function onHeroLeave() {
        targetX = 0;
        targetY = 0;
        ensureTick();
    }

    function reset() {
        targetX = 0;
        targetY = 0;
        currentX = 0;
        currentY = 0;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        avatarImg.style.transform = '';
        heroText.style.transform = '';
        heroSocials.style.transform = '';
    }

    function enable() {
        hero.addEventListener('mousemove', onHeroMove);
        hero.addEventListener('mouseleave', onHeroLeave);
    }

    function disable() {
        hero.removeEventListener('mousemove', onHeroMove);
        hero.removeEventListener('mouseleave', onHeroLeave);
        reset();
    }

    function applyMode() {
        if (finePointer.matches && !reducedMotion.matches) {
            enable();
        } else {
            disable();
        }
    }

    applyMode();

    if (typeof finePointer.addEventListener === 'function') {
        finePointer.addEventListener('change', applyMode);
        reducedMotion.addEventListener('change', applyMode);
    }
})();

// ===== GLOBAL GLITCH PULSE (переменные лаги всей страницей сразу) =====
(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = null;

    const rand = (min, max) => Math.random() * (max - min) + min;

    function pulse() {
        if (reduced.matches) {
            schedule();
            return;
        }

        const strong = Math.random() < 0.16;

        const gx = rand(strong ? -18 : -9, strong ? 18 : 9);
        const gy = rand(strong ? -7 : -3.5, strong ? 7 : 3.5);
        const skew = rand(strong ? -4.5 : -2.4, strong ? 4.5 : 2.4);
        const chroma = rand(strong ? 6 : 2.2, strong ? 13 : 6.5);
        const dur = strong ? rand(180, 320) : rand(90, 180);

        root.style.setProperty('--g-x', `${gx.toFixed(2)}px`);
        root.style.setProperty('--g-y', `${gy.toFixed(2)}px`);
        root.style.setProperty('--g-skew', `${skew.toFixed(2)}deg`);
        root.style.setProperty('--g-chroma', `${chroma.toFixed(2)}px`);
        root.style.setProperty('--g-dur', `${dur.toFixed(0)}ms`);

        document.body.classList.add('glitch-pulse');

        setTimeout(() => {
            document.body.classList.remove('glitch-pulse');
            schedule();
        }, dur);
    }

    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(pulse, rand(1600, 4800));
    }

    if (document.readyState === 'complete') {
        setTimeout(schedule, 2800);
    } else {
        window.addEventListener('load', () => setTimeout(schedule, 2800));
    }
})();

// ===== CURLY PARALLAX (desktop only) =====
(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = null;
    let targetX = 0, targetY = 0;
    let curX = 0, curY = 0;
    const EASE = 0.08;

    function tick() {
        curX += (targetX - curX) * EASE;
        curY += (targetY - curY) * EASE;

        root.style.setProperty('--par-x', curX.toFixed(3));
        root.style.setProperty('--par-y', curY.toFixed(3));

        if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = null;
        }
    }

    function ensure() {
        if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function onMove(e) {
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = (e.clientY / window.innerHeight) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, x));
        targetY = Math.max(-1, Math.min(1, y));
        ensure();
    }

    function reset() {
        targetX = 0; targetY = 0;
        curX = 0; curY = 0;
        root.style.setProperty('--par-x', '0');
        root.style.setProperty('--par-y', '0');
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    function enable() { window.addEventListener('mousemove', onMove); }
    function disable() { window.removeEventListener('mousemove', onMove); reset(); }

    function apply() {
        if (finePointer.matches && !reducedMotion.matches) enable();
        else disable();
    }

    apply();

    if (typeof finePointer.addEventListener === 'function') {
        finePointer.addEventListener('change', apply);
        reducedMotion.addEventListener('change', apply);
    }
})();

