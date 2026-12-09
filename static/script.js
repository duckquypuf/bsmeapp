const TIME_ZONE = 'Asia/Bahrain';
const TIMELINE_START_HOUR = 8;
const TIMELINE_END_HOUR = 18;

const TIMELINE_START_MINS = TIMELINE_START_HOUR * 60;
const TIMELINE_END_MINS = TIMELINE_END_HOUR * 60;
const TIMELINE_RANGE_MINS = TIMELINE_END_MINS - TIMELINE_START_MINS;
const TIMELINE_HOURS = TIMELINE_END_HOUR - TIMELINE_START_HOUR;

function minsToPercent(mins) {
    return ((mins - TIMELINE_START_MINS) / TIMELINE_RANGE_MINS) * 100;
}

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
        { sport: 'Swimming', start: '12:00', end: '13:30', match: 'School B vs School D', pitch: 'Pool 1' },
        { sport: 'Swimming', start: '9:00', end: '10:30', match: 'School B vs School D', pitch: 'Pool 1' },
    ]
};

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedKey = todayKey;

/* Event Timeline */
function renderHoursHeader() {
    const hoursEl = document.getElementById('timeline-hours');
    if (!hoursEl || hoursEl.children.length > 0) return;

    document.querySelector('.timeline-board')
        ?.style.setProperty('--hours', TIMELINE_HOURS);

    const fragment = document.createDocumentFragment();
    for (let h = TIMELINE_START_HOUR; h < TIMELINE_END_HOUR; h++) {
        const span = document.createElement('span');
        span.textContent = `${String(h).padStart(2, '0')}:00`;
        fragment.appendChild(span);
    }
    hoursEl.appendChild(fragment);
}

function createEventBlock(ev) {
    const startMins = toMinutes(ev.start);
    const endMins = toMinutes(ev.end);

    if (endMins <= TIMELINE_START_MINS || startMins >= TIMELINE_END_MINS) return null;

    const visibleStart = Math.max(startMins, TIMELINE_START_MINS);
    const visibleEnd = Math.min(endMins, TIMELINE_END_MINS);

    const block = document.createElement('div');
    block.className = `event-block sport-${ev.sport.toLowerCase()}`;
    block.dataset.end = ev.end;
    block.style.left = `${minsToPercent(visibleStart)}%`;
    block.style.width = `${((visibleEnd - visibleStart) / TIMELINE_RANGE_MINS) * 100}%`;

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
        const block = track && createEventBlock(ev);
        if (block) track.appendChild(block);
    });

    updateNowLine();
}
function updateNowLine() {
    const line = document.getElementById('now-line');
    if (!line) return;

    const now = getBahrainNow();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const isToday = selectedKey === todayKey;
    const inRange = currentMins >= TIMELINE_START_MINS && currentMins <= TIMELINE_END_MINS;

    line.style.display = isToday && inRange ? 'block' : 'none';
    line.style.left = `${minsToPercent(currentMins)}%`;

    document.querySelectorAll('.event-block').forEach(block => {
        const endMins = toMinutes(block.dataset.end);
        block.classList.toggle('past', isToday && currentMins > endMins);
    });
}
/* Page / Tab Navigation */
const SPORT_TABS = ['football', 'hockey', 'basketball', 'swimming'];
const TAB_IDS = ['overall', ...SPORT_TABS, 'schedule'];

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

    const sportsBtn = document.getElementById('sports-dropdown-btn');
    if (sportsBtn) {
        sportsBtn.classList.toggle('active', SPORT_TABS.includes(targetId));
    }

    document.getElementById('sports-dropdown')?.classList.remove('open');
    localStorage.setItem('bsmeActivePage', targetId);
}

document.getElementById('sports-dropdown-btn')?.addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('sports-dropdown')?.classList.toggle('open');
});

document.addEventListener('click', e => {
    if (!e.target.closest('#sports-dropdown')) {
        document.getElementById('sports-dropdown')?.classList.remove('open');
    }
});

document.querySelector('.nav-links')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-page]');
    if (btn) {
        showPage(btn.dataset.page);
    }
});

updateLiveClock();
setInterval(updateLiveClock, 1000);

renderTimeline();
setInterval(updateNowLine, 10000);

const savedPage = localStorage.getItem('bsmeActivePage');
showPage(savedPage || 'overall');