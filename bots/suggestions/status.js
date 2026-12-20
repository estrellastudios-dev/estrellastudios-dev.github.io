(() => {
    const panel = document.querySelector('.live-status');
    const badge = panel.querySelector('[role="status"]');
    const field = key => panel.querySelector('[data-value="' + key + '"]');
    const en = document.documentElement.lang === 'en';
    const labels = {
        online: en ? 'Online' : 'En línea',
        offline: en ? 'Offline' : 'Desconectado',
        reconnecting: en ? 'Reconnecting' : 'Reconectando',
        unknown: en ? 'Unknown status' : 'Estado desconocido',
        unavailable: en ? 'Status unavailable' : 'Estado no disponible'
    };
    const timestamp = new Intl.DateTimeFormat(en ? 'en-US' : 'es-EC', {
        dateStyle: 'medium', timeStyle: 'medium'
    });
    let expiry;

    function setState(state) {
        badge.dataset.state = state;
        badge.textContent = labels[state];
    }

    function duration(seconds) {
        const n = Math.floor(seconds);
        return Math.floor(n / 86400) + ' d ' + Math.floor(n / 3600) % 24 + ' h '
            + Math.floor(n / 60) % 60 + ' min ' + n % 60 + ' s';
    }

    async function refresh() {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        try {
            const response = await fetch('https://suggestions-status-api.orlando50002001.workers.dev/status', {
                cache: 'no-store', signal: controller.signal
            });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const data = await response.json();
            if (typeof data.status !== 'string') throw new Error('Invalid status');
            const valid = n => Number.isFinite(n) && n >= 0;
            const seen = valid(data.lastSeen) && data.lastSeen <= 8640000000000000;
            field('servers').textContent = valid(data.servers) ? data.servers : '—';
            field('ping').textContent = data.pingMs === null ? (en ? 'Calculating…' : 'Calculando…')
                : valid(data.pingMs) ? data.pingMs + ' ms' : '—';
            field('uptime').textContent = valid(data.uptimeSeconds) ? duration(data.uptimeSeconds) : '—';
            field('updated').textContent = seen ? timestamp.format(data.lastSeen) : '—';

            clearTimeout(expiry);
            const remaining = data.lastSeen + 180000 - Date.now();
            if (seen && remaining <= 0) {
                setState('offline');
            } else {
                setState(Object.hasOwn(labels, data.status) ? data.status : 'unknown');
                if (seen && remaining <= 2147483647) {
                    expiry = setTimeout(() => setState('offline'), remaining);
                }
            }
        } catch {
            clearTimeout(expiry);
            setState('unavailable');
            panel.querySelectorAll('dd').forEach(item => item.textContent = '—');
        } finally {
            clearTimeout(timeout);
        }
    }

    refresh();
    setInterval(refresh, 60000);
})();
