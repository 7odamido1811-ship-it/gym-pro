// ==================== العناصر الأساسية ====================
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const activeDaySubtitle = document.getElementById('activeDaySubtitle');

const navButtons = document.querySelectorAll('.bubble-nav-btn');
const pageViews = document.querySelectorAll('.page-view');

// التايمر
const timeDisplay = document.getElementById('timeDisplay');
const progressRing = document.getElementById('progressRing');
const phaseBadge = document.getElementById('phaseBadge');
const phaseText = document.getElementById('phaseText');
const currentExerciseLabel = document.getElementById('currentExerciseLabel');
const currentSetNum = document.getElementById('currentSetNum');
const targetSetsNum = document.getElementById('targetSetsNum');

const startPauseBtn = document.getElementById('startPauseBtn');
const playIcon = document.getElementById('playIcon');
const playText = document.getElementById('playText');
const resetBtn = document.getElementById('resetBtn');
const skipBtn = document.getElementById('skipBtn');
const minus30Btn = document.getElementById('minus30Btn');
const plus30Btn = document.getElementById('plus30Btn');

const timerDayName = document.getElementById('timerDayName');
const timerExerciseList = document.getElementById('timerExerciseList');
const exCount = document.getElementById('exCount');

// الجدول الأسبوعي (السبت → الخميس فقط، بدون الجمعة)
const DAYS_ORDER = [
    { key: 'sat', label: 'السبت' },
    { key: 'sun', label: 'الأحد' },
    { key: 'mon', label: 'الإثنين' },
    { key: 'tue', label: 'الثلاثاء' },
    { key: 'wed', label: 'الأربعاء' },
    { key: 'thu', label: 'الخميس' }
];

const dayChips = document.querySelectorAll('.day-chip');
const selectedScheduleDayTitle = document.getElementById('selectedScheduleDayTitle');
const setActiveDayBtn = document.getElementById('setActiveDayBtn');
const newExInput = document.getElementById('newExInput');
const addExBtn = document.getElementById('addExBtn');
const scheduleExerciseList = document.getElementById('scheduleExerciseList');

// الإعدادات والنغمة
const workMinutesInput = document.getElementById('workMinutesInput');
const restMinutesInput = document.getElementById('restMinutesInput');
const targetSetsInput = document.getElementById('targetSetsInput');
const customAudioInput = document.getElementById('customAudioInput');
const audioFileName = document.getElementById('audioFileName');
const testSoundBtn = document.getElementById('testSoundBtn');
const voiceFeedbackToggle = document.getElementById('voiceFeedbackToggle');
const wakeLockToggle = document.getElementById('wakeLockToggle');

const STORAGE_KEYS = {
    WEEKLY_SCHEDULE: 'gym_pro_weekly_v2',
    ACTIVE_DAY: 'gym_pro_active_day_v2',
    WORK_MIN: 'gym_pro_work_min_v2',
    REST_MIN: 'gym_pro_rest_min_v2',
    TARGET_SETS: 'gym_pro_target_sets_v2',
    THEME: 'gym_pro_theme_v2',
    VOICE: 'gym_pro_voice_v2',
    WAKE_LOCK: 'gym_pro_wakelock_v2',
    AUDIO_NAME: 'gym_pro_audio_name_v2'
};

const DEFAULT_SCHEDULE = {
    sat: [
        { name: "بنش بريس (Bench Press)", done: false },
        { name: "تفتيح دمبل عالي (Incline Fly)", done: false },
        { name: "متوازي صدر (Chest Dips)", done: false },
        { name: "ترايسبس كابل (Cable Pushdown)", done: false }
    ],
    sun: [
        { name: "سحب علوي واسع (Lat Pulldown)", done: false },
        { name: "تجديف بار (Barbell Row)", done: false },
        { name: "بايسبس بار (Barbell Curl)", done: false }
    ],
    mon: [
        { name: "سكوات (Barbell Squat)", done: false },
        { name: "ليج بريس (Leg Press)", done: false },
        { name: "رفرفة سمانة (Calf Raises)", done: false }
    ],
    tue: [
        { name: "ضغط كتف أمامي (Overhead Press)", done: false },
        { name: "رفرفة جانبي (Lateral Raise)", done: false }
    ],
    wed: [
        { name: "بنش مائل دمبل (Incline Dumbbell Press)", done: false },
        { name: "سحب أرضي (Seated Cable Row)", done: false }
    ],
    thu: [
        { name: "ديدليفت روماني (Romanian Deadlift)", done: false },
        { name: "بطن كابل (Cable Crunch)", done: false }
    ]
};

function getDayLabel(dayKey) {
    const found = DAYS_ORDER.find(d => d.key === dayKey);
    return found ? found.label : 'السبت';
}

function loadWeeklySchedule() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.WEEKLY_SCHEDULE);
        if (raw) {
            const parsed = JSON.parse(raw);
            const clean = {};
            DAYS_ORDER.forEach(d => {
                clean[d.key] = Array.isArray(parsed[d.key])
                    ? parsed[d.key]
                    : DEFAULT_SCHEDULE[d.key].map(x => ({ ...x }));
            });
            return clean;
        }
    } catch (e) {
        console.error(e);
    }
    const fresh = {};
    DAYS_ORDER.forEach(d => {
        fresh[d.key] = DEFAULT_SCHEDULE[d.key].map(x => ({ ...x }));
    });
    return fresh;
}

let weeklySchedule = loadWeeklySchedule();
let activeTimerDay = localStorage.getItem(STORAGE_KEYS.ACTIVE_DAY) || 'sat';
if (!weeklySchedule[activeTimerDay]) activeTimerDay = 'sat';
let viewedScheduleDay = activeTimerDay;

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEYS.WEEKLY_SCHEDULE, JSON.stringify(weeklySchedule));
        localStorage.setItem(STORAGE_KEYS.ACTIVE_DAY, activeTimerDay);
        localStorage.setItem(STORAGE_KEYS.WORK_MIN, workMinutesInput.value);
        localStorage.setItem(STORAGE_KEYS.REST_MIN, restMinutesInput.value);
        localStorage.setItem(STORAGE_KEYS.TARGET_SETS, targetSetsInput.value);
        localStorage.setItem(STORAGE_KEYS.THEME, document.documentElement.getAttribute('data-theme') || 'dark');
        localStorage.setItem(STORAGE_KEYS.VOICE, voiceFeedbackToggle.checked ? '1' : '0');
        localStorage.setItem(STORAGE_KEYS.WAKE_LOCK, wakeLockToggle.checked ? '1' : '0');
    } catch (e) {
        console.error(e);
    }
}

// استرجاع الإعدادات
const savedWork = localStorage.getItem(STORAGE_KEYS.WORK_MIN);
const savedRest = localStorage.getItem(STORAGE_KEYS.REST_MIN);
const savedSets = localStorage.getItem(STORAGE_KEYS.TARGET_SETS);
const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
const savedVoice = localStorage.getItem(STORAGE_KEYS.VOICE);
const savedWakeLock = localStorage.getItem(STORAGE_KEYS.WAKE_LOCK);
const savedAudioName = localStorage.getItem(STORAGE_KEYS.AUDIO_NAME);

if (savedWork && parseFloat(savedWork) > 0) workMinutesInput.value = savedWork;
if (savedRest && parseFloat(savedRest) > 0) restMinutesInput.value = savedRest;
if (savedSets && parseInt(savedSets, 10) > 0) targetSetsInput.value = parseInt(savedSets, 10);

const initialTheme = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
document.documentElement.setAttribute('data-theme', initialTheme);
themeIcon.className = initialTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';

if (savedVoice !== null) voiceFeedbackToggle.checked = savedVoice === '1';
if (savedWakeLock !== null) wakeLockToggle.checked = savedWakeLock === '1';
if (savedAudioName) audioFileName.textContent = savedAudioName;

// ==================== التنقل بين الصفحات بالبابل ====================
navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        pageViews.forEach(view => {
            view.classList.toggle('active', view.id === targetId);
        });
    });
});

// ==================== الثيم و Wake Lock ====================
let wakeLockSentinel = null;

async function requestScreenWakeLock() {
    if (!wakeLockToggle.checked || !('wakeLock' in navigator)) return;
    try {
        if (!wakeLockSentinel) {
            wakeLockSentinel = await navigator.wakeLock.request('screen');
            wakeLockSentinel.addEventListener('release', () => {
                wakeLockSentinel = null;
            });
        }
    } catch (_) {}
}

async function releaseScreenWakeLock() {
    if (wakeLockSentinel) {
        try {
            await wakeLockSentinel.release();
        } catch (_) {}
        wakeLockSentinel = null;
    }
}

themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const nextTheme = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', nextTheme);
    themeIcon.className = nextTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    saveState();
});

// ==================== الصوت و IndexedDB ====================
const DB_NAME = 'GymProAudioDB';
const STORE_NAME = 'audioFiles';
let customAudio = new Audio();
customAudio.preload = 'auto';
let hasCustomAudio = false;
let activeObjectUrl = null;
let audioCtxInstance = null;

function openAudioDB() {
    return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function saveAudioBlobToDB(blob, name) {
    try {
        const db = await openAudioDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put({ blob, name }, 'customAlertAudio');
        localStorage.setItem(STORAGE_KEYS.AUDIO_NAME, name);
    } catch (err) {
        console.error(err);
    }
}

function applyAudioBlob(blob, name) {
    if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
    }
    const url = URL.createObjectURL(blob);
    activeObjectUrl = url;
    customAudio.src = url;
    hasCustomAudio = true;
    if (name) audioFileName.textContent = name;
}

async function loadSavedAudioFromDB() {
    try {
        const db = await openAudioDB();
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get('customAlertAudio');
        req.onsuccess = () => {
            const record = req.result;
            if (record && record.blob) {
                applyAudioBlob(record.blob, record.name);
            }
        };
    } catch (err) {
        console.error(err);
    }
}

customAudioInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        applyAudioBlob(file, file.name);
        await saveAudioBlobToDB(file, file.name);
    }
});

function playHeadsetAlert(messageToSpeak) {
    if (hasCustomAudio && customAudio.src) {
        customAudio.pause();
        customAudio.currentTime = 0;
        customAudio.play().catch(err => console.log(err));
    } else {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                if (!audioCtxInstance) audioCtxInstance = new AudioCtx();
                if (audioCtxInstance.state === 'suspended') audioCtxInstance.resume();
                const oscillator = audioCtxInstance.createOscillator();
                const gainNode = audioCtxInstance.createGain();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(528, audioCtxInstance.currentTime);
                gainNode.gain.setValueAtTime(0.2, audioCtxInstance.currentTime);
                oscillator.connect(gainNode);
                gainNode.connect(audioCtxInstance.destination);
                oscillator.start();
                setTimeout(() => {
                    try { oscillator.stop(); } catch (_) {}
                }, 600);
            }
        } catch (err) {
            console.log(err);
        }
    }

    if (voiceFeedbackToggle.checked && 'speechSynthesis' in window) {
        setTimeout(() => {
            try {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(messageToSpeak);
                utterance.lang = 'ar-SA';
                utterance.rate = 1.0;
                window.speechSynthesis.speak(utterance);
            } catch (err) {
                console.log(err);
            }
        }, 700);
    }
}

testSoundBtn.addEventListener('click', () => {
    playHeadsetAlert("تجربة الصوت في السماعة، جاهز للتمرين!");
});

// ==================== حالة التايمر ====================
let currentExIndex = 0;
let currentSet = 1;
let isRestPhase = false;
let isRunning = false;
let timerInterval = null;

function getWorkSeconds() {
    const val = parseFloat(workMinutesInput.value);
    return (isNaN(val) || val <= 0) ? 120 : val * 60;
}

function getRestSeconds() {
    const val = parseFloat(restMinutesInput.value);
    return (isNaN(val) || val <= 0) ? 300 : val * 60;
}

function getTargetSets() {
    const val = parseInt(targetSetsInput.value, 10);
    return (isNaN(val) || val <= 0) ? 4 : val;
}

let totalSeconds = getWorkSeconds();
let remainingSeconds = totalSeconds;

function getActiveDayExercises() {
    return weeklySchedule[activeTimerDay] || [];
}

function syncHeaderAndSets() {
    const dayLabel = getDayLabel(activeTimerDay);
    activeDaySubtitle.textContent = `جدول اليوم: ${dayLabel}`;
    timerDayName.textContent = dayLabel;
    currentSetNum.textContent = currentSet;
    targetSetsNum.textContent = getTargetSets();
}

function updateDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = Math.floor(remainingSeconds % 60);
    timeDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const circumference = 597;
    const safeTotal = totalSeconds || 1;
    const offset = circumference - (remainingSeconds / safeTotal) * circumference;
    progressRing.style.strokeDashoffset = isNaN(offset) ? 0 : Math.max(0, Math.min(circumference, offset));
    syncHeaderAndSets();
}

function switchPhase() {
    const dayExercises = getActiveDayExercises();
    const maxSets = getTargetSets();

    if (!isRestPhase) {
        isRestPhase = true;
        totalSeconds = getRestSeconds();
        remainingSeconds = totalSeconds;

        phaseBadge.classList.add('rest-mode');
        phaseText.textContent = `استراحة (${restMinutesInput.value} د)`;
        progressRing.style.stroke = "var(--accent-rest)";
        startPauseBtn.classList.add('rest-btn');

        const nextExName = dayExercises[currentExIndex] ? dayExercises[currentExIndex].name : "التمرين التالي";
        currentExerciseLabel.textContent = `القادم: ${nextExName}`;
        renderAllLists();

        playHeadsetAlert(`عاش! خد استراحة ${restMinutesInput.value} دقائق.`);
    } else {
        isRestPhase = false;
        if (currentSet < maxSets) {
            currentSet++;
        } else {
            currentSet = 1;
            if (dayExercises[currentExIndex]) {
                dayExercises[currentExIndex].done = true;
            }
            if (dayExercises.length > 0) {
                const wrapped = (currentExIndex + 1) >= dayExercises.length;
                currentExIndex = (currentExIndex + 1) % dayExercises.length;
                if (wrapped) {
                    dayExercises.forEach(item => { item.done = false; });
                }
            }
        }

        saveState();
        totalSeconds = getWorkSeconds();
        remainingSeconds = totalSeconds;

        phaseBadge.classList.remove('rest-mode');
        phaseText.textContent = "وقت التمرين الآن";
        progressRing.style.stroke = "var(--accent-work)";
        startPauseBtn.classList.remove('rest-btn');

        const activeExName = dayExercises[currentExIndex] ? dayExercises[currentExIndex].name : "تمرين حر";
        currentExerciseLabel.textContent = activeExName;
        renderAllLists();

        playHeadsetAlert(`الراحة خلصت! يلا اتمرن ${activeExName}`);
    }
    updateDisplay();
}

function toggleTimer() {
    if (isRunning) {
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
        playIcon.className = 'fa-solid fa-play';
        playText.textContent = 'استكمال';
        releaseScreenWakeLock();
    } else {
        clearInterval(timerInterval);
        isRunning = true;
        playIcon.className = 'fa-solid fa-pause';
        playText.textContent = 'إيقاف مؤقت';
        requestScreenWakeLock();

        timerInterval = setInterval(() => {
            if (remainingSeconds > 0) {
                remainingSeconds--;
                updateDisplay();
            } else {
                switchPhase();
            }
        }, 1000);
    }
}

startPauseBtn.addEventListener('click', toggleTimer);

resetBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    isRunning = false;
    isRestPhase = false;
    currentSet = 1;
    totalSeconds = getWorkSeconds();
    remainingSeconds = totalSeconds;
    playIcon.className = 'fa-solid fa-play';
    playText.textContent = 'ابدأ';
    phaseBadge.classList.remove('rest-mode');
    phaseText.textContent = "جاهز للتمرين";
    progressRing.style.stroke = "var(--accent-work)";
    startPauseBtn.classList.remove('rest-btn');
    releaseScreenWakeLock();

    const dayExercises = getActiveDayExercises();
    if (dayExercises[currentExIndex]) {
        currentExerciseLabel.textContent = dayExercises[currentExIndex].name;
    } else {
        currentExerciseLabel.textContent = "أضف تمارين من الجدول";
    }
    renderAllLists();
    updateDisplay();
});

skipBtn.addEventListener('click', switchPhase);

plus30Btn.addEventListener('click', () => {
    remainingSeconds += 30;
    if (remainingSeconds > totalSeconds) totalSeconds = remainingSeconds;
    updateDisplay();
});

minus30Btn.addEventListener('click', () => {
    remainingSeconds = Math.max(0, remainingSeconds - 30);
    updateDisplay();
});

workMinutesInput.addEventListener('change', () => {
    saveState();
    if (!isRunning && !isRestPhase) {
        totalSeconds = getWorkSeconds();
        remainingSeconds = totalSeconds;
        updateDisplay();
    }
});

restMinutesInput.addEventListener('change', () => {
    saveState();
    if (!isRunning && isRestPhase) {
        totalSeconds = getRestSeconds();
        remainingSeconds = totalSeconds;
        updateDisplay();
    }
});

targetSetsInput.addEventListener('change', () => {
    const maxSets = getTargetSets();
    if (currentSet > maxSets) currentSet = maxSets;
    saveState();
    updateDisplay();
});

voiceFeedbackToggle.addEventListener('change', saveState);
wakeLockToggle.addEventListener('change', () => {
    saveState();
    if (wakeLockToggle.checked && isRunning) requestScreenWakeLock();
    if (!wakeLockToggle.checked) releaseScreenWakeLock();
});

// ==================== إدارة الجدول الأسبوعي ====================
dayChips.forEach(chip => {
    chip.addEventListener('click', () => {
        const dayKey = chip.getAttribute('data-day');
        if (!weeklySchedule[dayKey]) return;
        viewedScheduleDay = dayKey;
        dayChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-day') === dayKey));
        renderScheduleView();
    });
});

setActiveDayBtn.addEventListener('click', () => {
    activeTimerDay = viewedScheduleDay;
    currentExIndex = 0;
    currentSet = 1;
    saveState();
    const list = getActiveDayExercises();
    currentExerciseLabel.textContent = list[0] ? list[0].name : "أضف تمارين لهذا اليوم";
    renderAllLists();
    updateDisplay();
    document.querySelector('.bubble-nav-btn[data-target="page-timer"]').click();
});

function renderTimerExercises() {
    const list = getActiveDayExercises();
    if (currentExIndex >= list.length) currentExIndex = 0;
    exCount.textContent = `${list.length} تمارين`;
    timerExerciseList.innerHTML = '';

    if (list.length === 0) {
        currentExerciseLabel.textContent = "لا توجد تمارين لهذا اليوم";
        timerExerciseList.innerHTML = `<li class="ex-item"><span>افتح تبويب "الجدول" لإضافة تمارين ${getDayLabel(activeTimerDay)}.</span></li>`;
        return;
    }

    if (!isRestPhase && list[currentExIndex]) {
        currentExerciseLabel.textContent = list[currentExIndex].name;
    }

    list.forEach((ex, idx) => {
        const li = document.createElement('li');
        li.className = `ex-item ${idx === currentExIndex ? 'active-ex' : ''} ${ex.done ? 'done-ex' : ''}`;
        li.innerHTML = `<span>${idx + 1}. ${ex.name}</span>`;
        li.addEventListener('click', () => {
            currentExIndex = idx;
            currentSet = 1;
            currentExerciseLabel.textContent = ex.name;
            renderAllLists();
            updateDisplay();
        });
        timerExerciseList.appendChild(li);
    });
}

function renderScheduleView() {
    const label = getDayLabel(viewedScheduleDay);
    selectedScheduleDayTitle.textContent = `تمارين يوم ${label}${viewedScheduleDay === activeTimerDay ? ' (المفعل)' : ''}`;
    const list = weeklySchedule[viewedScheduleDay] || [];
    scheduleExerciseList.innerHTML = '';

    if (list.length === 0) {
        scheduleExerciseList.innerHTML = `<li class="ex-item"><span>مفيش تمارين متسجلة ليوم ${label} لسه.</span></li>`;
        return;
    }

    list.forEach((ex, idx) => {
        const li = document.createElement('li');
        li.className = `ex-item ${ex.done ? 'done-ex' : ''}`;
        li.innerHTML = `
            <span>${idx + 1}. ${ex.name}</span>
            <button class="delete-ex" onclick="deleteScheduleExercise(event, '${viewedScheduleDay}', ${idx})" title="حذف">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        scheduleExerciseList.appendChild(li);
    });
}

function renderAllLists() {
    renderTimerExercises();
    renderScheduleView();
}

addExBtn.addEventListener('click', () => {
    const name = newExInput.value.trim();
    if (!name) return;
    if (!weeklySchedule[viewedScheduleDay]) weeklySchedule[viewedScheduleDay] = [];
    weeklySchedule[viewedScheduleDay].push({ name, done: false });
    newExInput.value = '';
    saveState();
    renderAllLists();
});

newExInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addExBtn.click();
});

window.deleteScheduleExercise = function(e, dayKey, index) {
    e.stopPropagation();
    if (!weeklySchedule[dayKey]) return;
    weeklySchedule[dayKey].splice(index, 1);
    if (dayKey === activeTimerDay && currentExIndex >= weeklySchedule[dayKey].length) {
        currentExIndex = 0;
    }
    saveState();
    renderAllLists();
};

// ==================== التشغيل الأولي ====================
dayChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-day') === viewedScheduleDay));
renderAllLists();
updateDisplay();
loadSavedAudioFromDB();
