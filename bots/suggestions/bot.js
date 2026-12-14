const search = document.querySelector('#cmd-search');
if (search) {
    const buttons = document.querySelectorAll('.filter-btn');
    function filter() {
        const group = Number(document.querySelector('.filter-btn.active').dataset.group);
        const query = search.value.trim().toLowerCase();
        let count = 0;
        document.querySelectorAll('.cmd-category').forEach((section, i) => {
            section.querySelectorAll('.cmd-card').forEach(card => {
                card.hidden = !card.textContent.toLowerCase().includes(query);
            });
            section.hidden = (group && group !== i + 1) || !section.querySelector('.cmd-card:not([hidden])');
            if (!section.hidden) count++;
        });
        document.querySelector('#empty').hidden = count > 0;
    }
    buttons.forEach(button => button.onclick = () => {
        buttons.forEach(item => item.classList.toggle('active', item === button));
        filter();
    });
    search.oninput = filter;
}

const editor = document.querySelector('#editor');
if (editor) {
    const en = document.documentElement.lang === 'en';
    const el = editor.elements;
    const get = id => document.getElementById(id);
    const defaults = ['#2b2d31', '#57f287', '#ed4245'];
    let colors = defaults.slice();
    let vote = 0;
    function snapshot() {
        return { fields: new FormData(editor), colors: colors.slice() };
    }
    let saved = snapshot();
    function render() {
        const state = el.state.selectedIndex;
        el.color.value = colors[state];
        document.querySelector('.embed').style.borderColor = colors[state];
        ['header', 'title', 'extra', 'foot'].forEach((id, i) => {
            get(id).textContent = el['text' + i].value;
        });
        get('thumb').hidden = el.image.selectedIndex === 2;
        get('thumb').src = el.image.selectedIndex === 1
            ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#5865f2"/><text x="22" y="30" text-anchor="middle" font-size="24" fill="white">A</text></svg>')
            : '../../assets/img/logo.png';
        const up = 8 + Number(vote === 1);
        const down = 2 + Number(vote === -1);
        const percent = Math.round(100 * up / (up + down));
        document.querySelector('.meter div').style.width = percent + '%';
        get('result').textContent = el.state.options[state].text + ' · ▲ ' + up + ' (' + percent + '%) · ▼ ' + down + ' (' + (100-percent) + '%)';
        for (const [id, value] of [['yes', 1], ['no', -1]]) {
            get(id).disabled = state !== 0;
            get(id).setAttribute('aria-pressed', vote === value);
        }
    }
    get('yes').onclick = () => { vote = 1; render(); };
    get('no').onclick = () => { vote = -1; render(); };
    const status = editor.querySelector('output');
    editor.oninput = event => {
        if (event.target === el.color) colors[el.state.selectedIndex] = el.color.value;
        status.value = '';
        render();
    };
    editor.onsubmit = event => {
        event.preventDefault();
        saved = snapshot();
        status.value = en ? 'Saved for this demo' : 'Guardado para esta demo';
    };
    get('cancel').onclick = () => {
        saved.fields.forEach((value, name) => el[name].value = value);
        colors = saved.colors.slice();
        status.value = '';
        render();
    };
    editor.onreset = () => {
        colors = defaults.slice();
        status.value = '';
        setTimeout(render, 0);
    };
    render();
}
