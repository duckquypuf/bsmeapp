const TIME_ZONE = 'Asia/Bahrain';
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
});

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
});

/* Live Clock */
function updateLiveClock() {
    const now = new Date();
    const timeEl = document.getElementById('live-time');
    const dateEl = document.getElementById('live-date');

    if (timeEl) timeEl.textContent = timeFormatter.format(now);
    if (dateEl) dateEl.textContent = dateFormatter.format(now);
}

/* Date & Time Helpers */
function getBahrainNow() {
    return new Date(new Date().toLocaleString('en-US', { timeZone: TIME_ZONE }));
}

function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function toMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

const today = getBahrainNow();
const todayKey = formatDateKey(today);

const scheduleEvents = {
    [todayKey]: [
        { sport: 'Football', start: '10:00', end: '11:00', match: 'School A vs School B', pitch: 'Pitch 1' },
        { sport: 'Football', start: '11:30', end: '12:30', match: 'School C vs School D', pitch: 'Pitch 2' },
        { sport: 'Hockey', start: '11:00', end: '12:00', match: 'School A vs School C', pitch: 'Pitch 3' },
        { sport: 'Basketball', start: '14:00', end: '15:30', match: 'School B vs School D', pitch: 'Court 1'},
        { sport: 'Hockey', start: '12:00', end: '13:30', match: 'School B vs School D', pitch: 'Court 1' },
        { sport: 'Basketball', start: '12:00', end: '13:30', match: 'School B vs School D', pitch: 'Court 1' },
    ]
};

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedKey = todayKey;

/* Mini Calendar */
function renderCalendar() {
    const daysEl = document.getElementById('cal-days');
    const monthYearEl = document.getElementById('cal-month-year');
    if (!daysEl || !monthYearEl) return;

    monthYearEl.innerHTML = `${MONTHS[viewMonth]}<br><span style="font-size:12px">${viewYear}</span>`;

    const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < firstDayOffset; i++) {
        fragment.appendChild(document.createElement('li'));
    }

    for (let day = 1; day <= totalDays; day++) {
        const dateKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const li = document.createElement('li');
        li.textContent = day;

        if (dateKey === selectedKey) {
            li.classList.add('active');
        }

        li.addEventListener('click', () => {
            selectedKey = dateKey;
            renderCalendar();
            renderTimeline();
        });

        fragment.appendChild(li);
    }

    daysEl.replaceChildren(fragment);
}

/* Event Timeline */
function renderHoursHeader() {
    const hoursEl = document.getElementById('timeline-hours');
    if (!hoursEl || hoursEl.children.length > 0) return;

    const fragment = document.createDocumentFragment();
    for (let h = 0; h < 24; h++) {
        const span = document.createElement('span');
        span.textContent = `${String(h).padStart(2, '0')}:00`;
        fragment.appendChild(span);
    }
    hoursEl.appendChild(fragment);
}

function createEventBlock(ev) {
    const startMins = toMinutes(ev.start);
    const endMins = toMinutes(ev.end);

    const block = document.createElement('div');
    block.className = `event-block sport-${ev.sport.toLowerCase()}`;
    block.dataset.end = ev.end;
    block.style.left = `${(startMins / 1440) * 100}%`;
    block.style.width = `${((endMins - startMins) / 1440) * 100}%`;

    const title = document.createElement('strong');
    title.textContent = ev.match;

    const meta = document.createElement('span');
    meta.textContent = `${ev.start}-${ev.end} • ${ev.pitch}`;

    block.append(title, meta);
    return block;
}

function renderTimeline() {
    const hoursEl = document.getElementById('timeline-hours');
    const headingEl = document.getElementById('schedule-heading');
    if (!hoursEl) return;

    if (headingEl) {
        headingEl.textContent = `Sports Event Schedule (${selectedKey})`;
    }

    renderHoursHeader();

    document.querySelectorAll('.timeline-track').forEach(track => {
        track.replaceChildren();
    });

    const events = scheduleEvents[selectedKey] || [];
    events.forEach(ev => {
        const track = document.querySelector(`.timeline-track[data-sport="${ev.sport}"]`);
        if (track) {
            track.appendChild(createEventBlock(ev));
        }
    });

    updateNowLine();
}

function updateNowLine() {
    const line = document.getElementById('now-line');
    if (!line) return;

    const isToday = selectedKey === todayKey;
    line.style.display = isToday ? 'block' : 'none';

    const now = getBahrainNow();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    line.style.left = `${(currentMins / 1440) * 100}%`;

    document.querySelectorAll('.event-block').forEach(block => {
        const endMins = toMinutes(block.dataset.end);
        block.classList.toggle('past', isToday && currentMins > endMins);
    });
}

/* Page / Tab Navigation */
const TAB_IDS = ['overall', 'football', 'schedule'];

function showPage(pageName) {
    const targetId = TAB_IDS.includes(pageName) ? pageName : 'overall';

    TAB_IDS.forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            section.hidden = id !== targetId;
        }
    });

    document.querySelectorAll('.nav-links button[data-page]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.page === targetId);
    });

    localStorage.setItem('bsmeActivePage', targetId);
}

/* Initialization */
document.getElementById('cal-prev')?.addEventListener('click', () => {
    if (--viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
    }
    renderCalendar();
});

document.getElementById('cal-next')?.addEventListener('click', () => {
    if (++viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
    }
    renderCalendar();
});

document.querySelector('.nav-links')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-page]');
    if (btn) {
        showPage(btn.dataset.page);
    }
});

updateLiveClock();
setInterval(updateLiveClock, 1000);

renderCalendar();
renderTimeline();
setInterval(updateNowLine, 10000);

const savedPage = localStorage.getItem('bsmeActivePage');
showPage(savedPage || 'overall');