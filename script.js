// Mobile menu
const menuBtn = document.querySelector('.menu-btn');
const siteNav = document.querySelector('#site-nav');

if (menuBtn && siteNav) {
    menuBtn.addEventListener('click', () => {
        const open = siteNav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open);
    });
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Company logos: repeat each row once so it loops without a gap
if (!reduceMotion) {
    document.querySelectorAll('.marquee ul').forEach(row => {
        const copy = row.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        row.after(copy);
    });
}

// Count the numbers up when they scroll into view
if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            countUp(entry.target);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stats dd').forEach(el => observer.observe(el));
}

function countUp(el) {
    const finalText = el.textContent;
    const digits = finalText.match(/[\d,]+/)[0];
    const target = Number(digits.replace(/,/g, ''));
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / 1200, 1);
        if (progress === 1) {
            el.textContent = finalText;
            return;
        }
        el.textContent = finalText.replace(digits, Math.floor(target * progress).toLocaleString('en-US'));
        requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// Arrows on the photo strip
const strip = document.querySelector('.photo-strip');
if (strip) {
    const move = direction => strip.scrollBy({
        left: direction * strip.clientWidth * 0.7,
        behavior: reduceMotion ? 'auto' : 'smooth'
    });
    document.querySelector('.arrow.prev').addEventListener('click', () => move(-1));
    document.querySelector('.arrow.next').addEventListener('click', () => move(1));
}

// Page counter on the report viewer
const reportPages = document.querySelector('.report-pages');
if (reportPages) {
    const count = document.querySelector('.report-count span');
    reportPages.addEventListener('scroll', () => {
        const page = Math.floor((reportPages.scrollTop + reportPages.clientHeight / 2) / (reportPages.scrollHeight / 30)) + 1;
        count.textContent = Math.min(page, 30);
    }, { passive: true });
}

// Alumni map: picking a city on the map or in the list highlights both
const cityList = document.querySelector('.cities');
if (cityList) {
    const highlight = () => {
        const open = cityList.querySelector('details[open]');
        document.querySelectorAll('.dot').forEach(dot => {
            dot.classList.toggle('on', Boolean(open) && dot.dataset.city === open.dataset.city);
        });
    };

    cityList.querySelectorAll('details').forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                cityList.querySelectorAll('details[open]').forEach(other => {
                    if (other !== item) other.open = false;
                });
            }
            highlight();
        });
    });

    document.querySelectorAll('.dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const item = cityList.querySelector(`[data-city="${dot.dataset.city}"]`);
            item.open = true;
            cityList.scrollTop = item.offsetTop - cityList.offsetTop;
        });
    });

    highlight();
}
