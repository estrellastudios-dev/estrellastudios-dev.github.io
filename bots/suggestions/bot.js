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
        const state = Number(el.state.value);
        editor.querySelectorAll('[data-state]').forEach(button => {
            button.setAttribute('aria-pressed', button.dataset.state === el.state.value);
        });
        editor.querySelectorAll('[data-setting]').forEach(button => {
            const active = el['setting'+button.dataset.setting].value === '1';
            button.setAttribute('aria-pressed', active);
            button.querySelector('span').textContent = active ? (en ? 'Yes' : 'Sí') : 'No';
        });
        el.color.value = colors[state];
        document.querySelector('.embed').style.borderColor = colors[state];
        ['header', 'title', 'extra', 'foot'].forEach((id, i) => {
            get(id).textContent = el['text' + i].value;
        });
        get('thumb').hidden = el.image.selectedIndex === 2;
        get('thumb').src = el.image.selectedIndex === 1
            ? '../../assets/img/bots/harin.png'
            : '../../assets/img/logo.png';
        const up = 8 + Number(vote === 1);
        const down = 2 + Number(vote === -1);
        const percent = Math.round(100 * up / (up + down));
        get('result').textContent = (en ? 'Total votes: ' : 'Total de votos: ') + (up + down);
        for (const [id, value] of [['yes', 1], ['no', -1]]) {
            const ratio = value === 1 ? percent : 100 - percent;
            get(id).querySelector('.track span').style.width = ratio + '%';
            get(id).querySelector('.count').textContent = (value === 1 ? up : down) + (en ? ' votes (' : ' votos (') + ratio + '%)';
            get(id).disabled = state !== 0;
            get(id).setAttribute('aria-pressed', vote === value);
        }
    }
    get('yes').onclick = () => { vote = 1; render(); };
    get('no').onclick = () => { vote = -1; render(); };
    const status = editor.querySelector('output');
    editor.querySelectorAll('[aria-controls]').forEach(button => {
        button.onclick = () => {
            const open = button.getAttribute('aria-expanded') !== 'true';
            editor.querySelectorAll('[aria-controls]').forEach(item => {
                const show = item === button && open;
                item.setAttribute('aria-expanded', show);
                get(item.getAttribute('aria-controls')).hidden = !show;
            });
        };
    });
    editor.querySelectorAll('[data-state], [data-setting]').forEach(button => {
        button.onclick = () => {
            if (button.hasAttribute('data-state')) el.state.value = button.dataset.state;
            else {
                const setting = el['setting'+button.dataset.setting];
                setting.value = setting.value === '1' ? '0' : '1';
            }
            status.value = '';
            render();
        };
    });
    editor.oninput = event => {
        if (event.target === el.color) colors[Number(el.state.value)] = el.color.value;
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
    editor.onreset = event => {
        event.preventDefault();
        for (let i = 0; i < 4; i++) el['text'+i].value = el['text'+i].defaultValue;
        el.image.selectedIndex = 1;
        colors = defaults.slice();
        status.value = '';
        render();
    };
    render();
}

const published = document.getElementById('published');
if (published) {
    const english = document.documentElement.lang === 'en';
    const draft = published.querySelector('#draft');
    const buttons = published.querySelectorAll('[data-vote]');
    const results = published.querySelectorAll('.ballot > div');
    const startingVotes = [8, 2];
    function showVote(choice) {
        const total = startingVotes[0] + startingVotes[1] + Number(Boolean(choice));
        const idea = draft.value.trim();
        published.querySelector('#message-text').textContent = idea || '…';
        buttons.forEach((button, index) => {
            const selected = Number(button.dataset.vote) === choice;
            button.disabled = !idea;
            button.setAttribute('aria-pressed', selected);
            const count = startingVotes[index] + Number(selected);
            const percent = Math.round(100 * count / total);
            results[index].querySelector('.track span').style.width = percent + '%';
            results[index].querySelector('.count').textContent = count + (english ? ' votes (' : ' votos (') + percent + '%)';
        });
        published.querySelector('#total').textContent = (english ? 'Total votes: ' : 'Total de votos: ') + total
            + (choice === 1 ? (english ? ' · For' : ' · A favor') : choice === -1 ? (english ? ' · Against' : ' · En contra') : '');
    }
    buttons.forEach(button => button.onclick = () => showVote(Number(button.dataset.vote)));
    draft.oninput = published.querySelector('#restart').onclick = () => showVote(0);
    showVote(0);
}
