// العناصر الأساسية
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const timeDisplay = document.getElementById('timeDisplay');
const progressRing = document.getElementById('progressRing');
const phaseBadge = document.getElementById('phaseBadge');
const phaseText = document.getElementById('phaseText');
const currentExerciseLabel = document.getElementById('currentExerciseLabel');

const startPauseBtn = document.getElementById('startPauseBtn');
const playIcon = document.getElementById('playIcon');
const playText = document.getElementById('playText');
const resetBtn = document.getElementById('resetBtn');
const skipBtn = document.getElementById('skipBtn');

const workMinutesInput = document.getElementById('workMinutesInput');
const restMinutesInput = document.getElementById('restMinutesInput');
const customAudioInput = document.getElementById('customAudioInput');
const audioFileName = document.getElementById('audioFileName');
const testSoundBtn = document.getElementById('testSoundBtn');
const voiceFeedbackToggle = document.getElementById('voiceFeedbackToggle');

const newExInput = document.getElementById('newExInput');
const addExBtn = document.getElementById('addExBtn');
const exerciseList = document.getElementById('exerciseList');
const exCount = document.getElementById('exCount');

// قائمة التمارين الافتراضية
let exercises = [
    { name: "بنش بريس (Bench Press)", done: false },
    { name: "تفتيح دمبل عالي (Incline Fly)", done: false },
    { name: "متوازي صدر (Chest Dips)", done: false },
    { name: "ترايسبس كابل (Cable Pushdown)", done: false }
];

let currentExIndex = 0;
let isRestPhase = false;
let isRunning = false;
let timerInterval = null;

let totalSeconds = parseFloat(workMinutesInput.value) * 60;
let remainingSeconds = totalSeconds;

// نغمة افتراضية هادية للسماعة (لو المستخدم لسه ما رفعش نغمة من جهازه)
let customAudio = new Audio();
let hasCustomAudio = false;

// 1. تبديل Light Mode و Dark Mode
themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    themeIcon.className = newTheme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
});

// 2. تحميل نغمة مخصصة من الموبايل/الكمبيوتر للسماعة
customAudioInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const fileURL = URL.createObjectURL(file);
        customAudio.src = fileURL;
        hasCustomAudio = true;
        audioFileName.textContent = file.name;
    }
});

// دالة تشغيل النغمة في السماعة (بدون رنين مزعج)
function playHeadsetAlert(messageToSpeak) {
    // 1. تشغيل النغمة المختارة في السماعة
    if (hasCustomAudio) {
        customAudio.currentTime = 0;
        customAudio.play().catch(err => console.log(err));
    } else {
        // نغمة إلكترونية ناعمة (Beep) للسماعة لو مفيش ملف مرفوع
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(528, audioCtx.currentTime); // تردد مريح للأذن
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        setTimeout(() => oscillator.stop(), 600);
    }

    // 2. نطق الرسالة في السماعة لو الزرار مفعل
    if (voiceFeedbackToggle.checked && 'speechSynthesis' in window) {
        setTimeout(() => {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(messageToSpeak);
            utterance.lang = 'ar-SA';
            utterance.rate = 1.0;
            window.speechSynthesis.speak(utterance);
        }, 700);
    }
}

testSoundBtn.addEventListener('click', () => {
    playHeadsetAlert("تجربة الصوت في السماعة، جاهز للتمرين!");
});

// 3. تحديث شكل الوقت والدائرة
function updateDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = Math.floor(remainingSeconds % 60);
    timeDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // تحديث الدائرة
    const circumference = 578;
    const offset = circumference - (remainingSeconds / totalSeconds) * circumference;
    progressRing.style.strokeDashoffset = isNaN(offset) ? 0 : offset;
}

// 4. الانتقال التلقائي بين التمرين والراحة
function switchPhase() {
    if (!isRestPhase) {
        // خلص وقت التمرين -> ندخل في الراحة
        isRestPhase = true;
        totalSeconds = parseFloat(restMinutesInput.value) * 60;
        remainingSeconds = totalSeconds;

        phaseBadge.classList.add('rest-mode');
        phaseText.textContent = `استراحة (${restMinutesInput.value} دقائق)`;
        progressRing.style.stroke = "var(--accent-rest)";
        startPauseBtn.classList.add('rest-btn');

        // تعليم التمرين الحالي إنه خلص وتحديد التمرين اللي عليه الدور
        if (exercises[currentExIndex]) {
            exercises[currentExIndex].done = true;
        }
        const nextIndex = (currentExIndex + 1) % exercises.length;
        const nextExName = exercises[nextIndex] ? exercises[nextIndex].name : "التمرين التالي";

        currentExerciseLabel.textContent = `القادم: ${nextExName}`;
        renderExercises();

        playHeadsetAlert(`عاش! خد استراحة ${restMinutesInput.value} دقائق. التمرين القادم هو ${nextExName}`);
    } else {
        // خلصت الراحة -> نبدأ التمرين اللي عليه الدور
        isRestPhase = false;
        currentExIndex = (currentExIndex + 1) % exercises.length;
        totalSeconds = parseFloat(workMinutesInput.value) * 60;
        remainingSeconds = totalSeconds;

        phaseBadge.classList.remove('rest-mode');
        phaseText.textContent = "وقت التمرين الآن";
        progressRing.style.stroke = "var(--accent-work)";
        startPauseBtn.classList.remove('rest-btn');

        const activeExName = exercises[currentExIndex] ? exercises[currentExIndex].name : "تمرين حر";
        currentExerciseLabel.textContent = activeExName;
        renderExercises();

        playHeadsetAlert(`الراحة خلصت! يلا اتمرن ${activeExName}`);
    }
    updateDisplay();
}

// 5. تشغيل وإيقاف المؤقت
function toggleTimer() {
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        playIcon.className = 'fa-solid fa-play';
        playText.textContent = 'استكمال';
    } else {
        isRunning = true;
        playIcon.className = 'fa-solid fa-pause';
        playText.textContent = 'إيقاف مؤقت';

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
    isRunning = false;
    isRestPhase = false;
    totalSeconds = parseFloat(workMinutesInput.value) * 60;
    remainingSeconds = totalSeconds;
    playIcon.className = 'fa-solid fa-play';
    playText.textContent = 'ابدأ';
    phaseBadge.classList.remove('rest-mode');
    phaseText.textContent = "جاهز للتمرين";
    progressRing.style.stroke = "var(--accent-work)";
    startPauseBtn.classList.remove('rest-btn');
    updateDisplay();
});

skipBtn.addEventListener('click', switchPhase);

// تحديث الوقت لو المستخدم غير الأرقام
workMinutesInput.addEventListener('change', () => {
    if (!isRunning && !isRestPhase) {
        totalSeconds = parseFloat(workMinutesInput.value) * 60;
        remainingSeconds = totalSeconds;
        updateDisplay();
    }
});

// 6. إدارة قائمة التمارين
function renderExercises() {
    exerciseList.innerHTML = '';
    exCount.textContent = `${exercises.length} تمارين`;

    exercises.forEach((ex, index) => {
        const li = document.createElement('li');
        li.className = `ex-item ${index === currentExIndex ? 'active-ex' : ''} ${ex.done ? 'done-ex' : ''}`;
        li.innerHTML = `
            <span>${index + 1}. ${ex.name}</span>
            <button class="delete-ex" onclick="deleteExercise(event, ${index})">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        `;
        li.addEventListener('click', () => {
            currentExIndex = index;
            currentExerciseLabel.textContent = ex.name;
            renderExercises();
        });
        exerciseList.appendChild(li);
    });
}

addExBtn.addEventListener('click', () => {
    const name = newExInput.value.trim();
    if (name) {
        exercises.push({ name, done: false });
        newExInput.value = '';
        renderExercises();
    }
});

window.deleteExercise = function(e, index) {
    e.stopPropagation();
    exercises.splice(index, 1);
    if (currentExIndex >= exercises.length) currentExIndex = 0;
    renderExercises();
};

// التشغيل الأولي
renderExercises();
updateDisplay();