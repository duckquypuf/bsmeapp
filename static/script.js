function updateLiveClock() {
    const now = new Date();

    const timeString = now.toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Bahrain',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    const dateString = now.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Bahrain',
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });

    document.getElementById('live-time').textContent = timeString;
    document.getElementById('live-date').textContent = dateString;
}

updateLiveClock();
setInterval(updateLiveClock, 1000);

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href && href.startsWith('/') && href !== window.location.pathname) {
            e.preventDefault();
            document.body.classList.add('page-exit');
            setTimeout(() => {
                window.location.href = href;
            }, 220);
        }
    });
});

const getBahrainNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bahrain' }));
const fmtKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toMins = t => t.split(':').map(Number).reduce((h, m) => h * 60 + m);

const today = getBahrainNow();
const todayKey = fmtKey(today);
const scheduleEvents = {
    [todayKey]: [
        { sport: 'Football', start: '10:00', end: '11:00', match: 'School A vs School B', pitch: 'Pitch 1' },
        { sport: 'Football', start: '11:30', end: '12:30', match: 'School C vs School D', pitch: 'Pitch 2' },
        { sport: 'Hockey', start: '11:00', end: '12:00', match: 'School A vs School C', pitch: 'Pitch 3' },
        { sport: 'Basketball', start: '14:00', end: '15:30', match: 'School B vs School D', pitch: 'Court 1' }
    ]
};

let viewYear = today.getFullYear(), viewMonth = today.getMonth(), selectedKey = todayKey;

function renderCalendar() {
    const daysEl = document.getElementById('cal-days');
    if (!daysEl) return;
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('cal-month-year').innerHTML = `${months[viewMonth]}<br><span style="font-size:12px">${viewYear}</span>`;
    daysEl.innerHTML = '';
    const firstDay = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    for (let i = 0; i < firstDay; i++) daysEl.innerHTML += '<li></li>';
    for (let d = 1; d <= totalDays; d++) {
        const key = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const li = document.createElement('li');
        li.textContent = d;
        if (key === selectedKey) li.classList.add('active');
        li.onclick = () => { selectedKey = key; renderCalendar(); renderTimeline(); };
        daysEl.appendChild(li);
    }
}

function renderTimeline() {
    const hoursEl = document.getElementById('timeline-hours');
    if (!hoursEl) return;
    document.getElementById('schedule-heading').textContent = `Sports Event Schedule (${selectedKey})`;
    if (!hoursEl.children.length) {
        for (let h = 0; h < 24; h++) hoursEl.innerHTML += `<span>${String(h).padStart(2, '0')}:00</span>`;
    }
    document.querySelectorAll('.timeline-track').forEach(t => t.innerHTML = '');
    (scheduleEvents[selectedKey] || []).forEach(ev => {
        const track = document.querySelector(`.timeline-track[data-sport="${ev.sport}"]`);
        if (!track) return;
        const b = document.createElement('div');
        b.className = `event-block sport-${ev.sport.toLowerCase()}`;
        b.dataset.end = ev.end;
        b.style.left = `${(toMins(ev.start) / 1440) * 100}%`;
        b.style.width = `${((toMins(ev.end) - toMins(ev.start)) / 1440) * 100}%`;
        b.innerHTML = `<strong>${ev.match}</strong><span>${ev.start}-${ev.end} • ${ev.pitch}</span>`;
        track.appendChild(b);
    });
    updateNowLine();
}

function updateNowLine() {
    const line = document.getElementById('now-line');
    if (!line) return;
    line.style.display = selectedKey === todayKey ? 'block' : 'none';
    const now = getBahrainNow();
    const curMins = now.getHours() * 60 + now.getMinutes();
    line.style.left = `${(curMins / 1440) * 100}%`;
    document.querySelectorAll('.event-block').forEach(b => b.classList.toggle('past', curMins > toMins(b.dataset.end)));
}

document.getElementById('cal-prev')?.addEventListener('click', () => { if (--viewMonth < 0) { viewMonth = 11; viewYear--; } renderCalendar(); });
document.getElementById('cal-next')?.addEventListener('click', () => { if (++viewMonth > 11) { viewMonth = 0; viewYear++; } renderCalendar(); });
renderCalendar();
renderTimeline();
setInterval(updateNowLine, 10000);

function showPage(name) {
    const navPage = name === "subject" ? "questions" : name;

    document.querySelectorAll("section").forEach(sec => {
        sec.hidden = sec.id !== name;
    });
    document.querySelectorAll("nav button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === navPage);
    });
    localStorage.setItem("activePage", name);
}

document.querySelector("nav").addEventListener("click", e => {
    if (e.target.dataset.page) showPage(e.target.dataset.page);
});