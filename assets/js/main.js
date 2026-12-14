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
    documentCard.prepend(contents);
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
