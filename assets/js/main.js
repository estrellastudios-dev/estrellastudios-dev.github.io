document.addEventListener('click', (e) => {
    if (e.target.closest('.nav-links a')) {
        document.body.classList.remove('nav-open');
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth > 800) {
        document.body.classList.remove('nav-open');
    }
});
/* Índice de documentos */
const documentCard = document.querySelector('article.card');
if (documentCard) {
    const english = document.documentElement.lang === 'en';
    const contents = document.createElement('details');
    contents.className = 'contents';
    const summary = document.createElement('summary');
    summary.textContent = english ? 'On this page' : 'En esta página';
    contents.append(summary);
    documentCard.querySelectorAll('h2').forEach((heading, index) => {
        heading.id ||= 'section-' + (index + 1);
        const anchor = document.createElement('a');
        anchor.href = '#' + heading.id;
        anchor.textContent = heading.textContent;
        contents.append(anchor);
    });
    const layout = document.createElement('div');
    layout.className = 'reading-layout';
    documentCard.before(layout);
    layout.append(contents, documentCard);
    const desktop = window.matchMedia('(min-width: 901px)');
    const adaptIndex = () => { contents.open = desktop.matches; };
    desktop.addEventListener('change', adaptIndex);
    adaptIndex();
}

const toggleMenu = document.querySelector('.nav-toggle');
if (toggleMenu) {
    const updateMenu = () => toggleMenu.setAttribute('aria-expanded', document.body.classList.contains('nav-open'));
    new MutationObserver(updateMenu).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    updateMenu();
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
            document.body.classList.remove('nav-open');
            toggleMenu.focus();
        }
    });
}

const studioLink = document.querySelector('.nav-links a[href$="#about"]');
if (studioLink && document.getElementById('about')) {
    const homeLink = document.querySelector('.nav-links a[href="index.html"]');
    function markSection() {
        const about = location.hash === '#about';
        homeLink.classList.toggle('active', !about);
        studioLink.classList.toggle('active', about);
        (about ? homeLink : studioLink).removeAttribute('aria-current');
        (about ? studioLink : homeLink).setAttribute('aria-current', 'location');
    }
    window.addEventListener('hashchange', markSection);
    markSection();
} else if (studioLink && location.pathname.includes('/estudio/')) {
    studioLink.classList.add('active');
    studioLink.setAttribute('aria-current', 'location');
}
