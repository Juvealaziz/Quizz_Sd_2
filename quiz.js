
const current = JSON.parse(localStorage.getItem('qc_current') || 'null');

let bank = [];
let index = 0;
let selected = null;
let answers = [];
let remaining = 300;
let timerId = null;
let isFinished = false;

const $ = id => document.getElementById(id);
function getQuizKey() {
    return [
        current.level,
        current.studentClass,
        current.subject
    ].join('_');
}

function getAttemptCount() {
    const attempts = JSON.parse(
        localStorage.getItem('qc_attempts') || '{}'
    );

    return attempts[getQuizKey()] || 0;
}

// =====================================
// CEK DATA QUIZ
// =====================================

if (!current) {
    location.href = 'index.html';
} else {
    const data = window.QUIZ_DATA || {};

    const subjectData =
        data[current.level]?.[String(current.studentClass)]?.[current.subject];

    if (!subjectData || !subjectData.questions?.length) {
        $('questionText').textContent =
            'Data soal tidak ditemukan. Silakan kembali ke beranda.';
    } else {
        bank = subjectData.questions;

        $('subjectName').textContent = subjectData.name;

        if ($('levelName')) {
            $('levelName').textContent = current.level;
        }

        if ($('className')) {
            $('className').textContent = `Kelas ${current.studentClass}`;
        }

        // SMP kelas 9 menggunakan 90 menit.
        // SD tetap menggunakan 5 menit seperti sebelumnya.
        remaining =
            current.level === 'SMP' &&
            String(current.studentClass) === '9' &&
            current.subject === 'informatika'
                ? 5400
                : 300;

        answers = new Array(bank.length).fill(null);

        render();
        updateTimer();

        timerId = setInterval(tick, 1000);
    }
}

// =====================================
// TIMER
// =====================================

function updateTimer() {
    if (!$('timer')) return;

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    $('timer').textContent =
        `⏱ ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function tick() {
    if (isFinished) return;

    remaining--;

    updateTimer();

    if (remaining <= 0) {
        clearInterval(timerId);
        finish();
    }
}

// =====================================
// TIPE SOAL
// =====================================

function getType(question) {
    const type = (question.type || '').toLowerCase();

    if (['essay', 'uraian', 'esai'].includes(type)) {
        return 'essay';
    }

    if (['pgk', 'multiple', 'multiple_choice'].includes(type)) {
        return 'pgk';
    }

    // Jika tidak memiliki pilihan jawaban,
    // anggap sebagai soal uraian.
    if (!Array.isArray(question.options)) {
        return 'essay';
    }

    return 'pg';
}
// =====================================
// TAMPILKAN SOAL
// =====================================

function render() {
    const question = bank[index];
    const type = getType(question);

    selected = answers[index];

    $('nextBtn').disabled = true;
    $('feedback').textContent = 'Pilih atau isi jawabanmu.';

    $('questionText').textContent = question.q;

    $('questionCount').textContent =
        `Soal ${index + 1} dari ${bank.length}`;

    $('progressBar').style.width =
        `${((index + 1) / bank.length) * 100}%`;

    $('nextBtn').textContent =
        index === bank.length - 1
            ? 'Lihat hasil 🎉'
            : 'Berikutnya →';

    // =================================
    // TAMPILKAN GAMBAR
    // =================================

    const imageContainer = $('questionImage');

    if (imageContainer) {
        imageContainer.innerHTML = '';

        if (question.image) {
            const img = document.createElement('img');

            img.src = question.image;
            img.alt = 'Ilustrasi soal';

            imageContainer.appendChild(img);
        }
    }

    // =================================
    // TAMPILKAN PILIHAN / JAWABAN
    // =================================

    const optionsContainer = $('options');

    optionsContainer.innerHTML = '';

    if (type === 'essay') {
        renderEssay(question);
    } else if (type === 'pgk') {
        renderMultipleChoice(question);
    } else {
        renderSingleChoice(question);
    }

    updateNextButton();
}

// =====================================
// PILIHAN GANDA (PG)
// =====================================

function renderSingleChoice(question) {
    const optionsContainer = $('options');

    if (!Array.isArray(question.options)) return;

    question.options.forEach((option, i) => {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'option';

        button.innerHTML = `
            <span class="letter">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]}</span>
            <span>${option}</span>
        `;

        if (selected === i) {
            button.classList.add('chosen');
        }

        button.onclick = () => {
            selected = i;
            answers[index] = i;

            document.querySelectorAll('.option').forEach(item => {
                item.classList.remove('chosen');
            });

            button.classList.add('chosen');

            $('feedback').textContent =
                'Jawaban dipilih. Tekan Berikutnya.';

            updateNextButton();
        };

        optionsContainer.appendChild(button);
    });
}

// =====================================
// PILIHAN GANDA KOMPLEKS (PGK)
// =====================================

function renderMultipleChoice(question) {
    const optionsContainer = $('options');

    if (!Array.isArray(question.options)) return;

    if (!Array.isArray(selected)) {
        selected = [];
    }

    question.options.forEach((option, i) => {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'option';

        button.innerHTML = `
            <span class="letter">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]}</span>
            <span>${option}</span>
        `;

        if (selected.includes(i)) {
            button.classList.add('chosen');
        }

        button.onclick = () => {
            if (selected.includes(i)) {
                selected = selected.filter(item => item !== i);
                button.classList.remove('chosen');
            } else {
                selected.push(i);
                button.classList.add('chosen');
            }

            selected.sort((a, b) => a - b);

            answers[index] = [...selected];

            $('feedback').textContent =
                selected.length > 0
                    ? `${selected.length} jawaban dipilih.`
                    : 'Pilih minimal satu jawaban.';

            updateNextButton();
        };

        optionsContainer.appendChild(button);
    });

    const note = document.createElement('p');

    note.className = 'feedback';
    note.textContent = 'Pilih semua jawaban yang benar.';

    optionsContainer.appendChild(note);
}

// =====================================
// SOAL URAIAN
// =====================================

function renderEssay(question) {
    const optionsContainer = $('options');

    const textarea = document.createElement('textarea');

    textarea.id = 'essayAnswer';
    textarea.placeholder = 'Tuliskan jawabanmu di sini...';
    textarea.rows = 6;

    textarea.style.width = '100%';
    textarea.style.padding = '14px';
    textarea.style.border = '1px solid #ddd';
    textarea.style.borderRadius = '12px';
    textarea.style.fontSize = '15px';
    textarea.style.resize = 'vertical';
    textarea.style.boxSizing = 'border-box';

    textarea.value =
        typeof selected === 'string' ? selected : '';

    textarea.addEventListener('input', () => {
        selected = textarea.value.trim();
        answers[index] = selected;

        $('feedback').textContent =
            selected
                ? 'Jawaban uraian tersimpan.'
                : 'Tuliskan jawabanmu terlebih dahulu.';

        updateNextButton();
    });

    optionsContainer.appendChild(textarea);
}

// =====================================
// AKTIFKAN / NONAKTIFKAN TOMBOL
// =====================================

function updateNextButton() {
    const type = getType(bank[index]);

    let valid = false;

    if (type === 'essay') {
        valid =
            typeof selected === 'string' &&
            selected.trim().length > 0;
    } else if (type === 'pgk') {
        valid =
            Array.isArray(selected) &&
            selected.length > 0;
    } else {
        valid = selected !== null && selected !== undefined;
    }

    $('nextBtn').disabled = !valid;
}

// =====================================
// TOMBOL BERIKUTNYA
// =====================================

$('nextBtn').onclick = () => {
    if (isFinished) return;

    updateNextButton();

    if ($('nextBtn').disabled) return;

    const question = bank[index];
    const type = getType(question);

    if (type === 'essay') {
        answers[index] = selected.trim();
    } else if (type === 'pgk') {
        answers[index] = [...selected];
    } else {
        answers[index] = selected;
    }

    index++;

    if (index >= bank.length) {
        finish();
    } else {
        render();
    }
};

// =====================================
// PERIKSA JAWABAN
// =====================================

function checkAnswer(question, userAnswer) {
    const type = getType(question);

    if (type === 'essay') {
        return null;
    }

    if (type === 'pgk') {
        if (!Array.isArray(userAnswer) ||
            !Array.isArray(question.answer)) {
            return false;
        }

        const user = [...userAnswer].sort((a, b) => a - b);
        const correct = [...question.answer].sort((a, b) => a - b);

        return JSON.stringify(user) === JSON.stringify(correct);
    }

    return userAnswer === question.answer;
}

// =====================================
// SELESAIKAN QUIZ
// =====================================

function finish() {
    if (isFinished) return;

    isFinished = true;

    clearInterval(timerId);
    // Hitung pengerjaan kuis
const attempts = JSON.parse(
    localStorage.getItem('qc_attempts') || '{}'
);

const quizKey = getQuizKey();

attempts[quizKey] = (attempts[quizKey] || 0) + 1;

localStorage.setItem('qc_attempts', JSON.stringify(attempts));

const attemptNumber = attempts[quizKey];

// Kunci review terbuka setelah pengerjaan kedua
const reviewUnlocked = attemptNumber >= 2;

    let correct = 0;
    let wrong = 0;
    let pending = 0;

    bank.forEach((question, i) => {
        const result = checkAnswer(question, answers[i]);

        if (result === true) {
            correct++;
        } else if (result === false) {
            wrong++;
        } else {
            // Soal uraian perlu diperiksa manual.
            pending++;
        }
    });

    // Nilai otomatis hanya menghitung PG dan PGK.
    const autoGraded = bank.length - pending;

    const score = autoGraded > 0
        ? Math.round((correct / autoGraded) * 100)
        : 0;

    const record = {
        ...current,

        score,
        correct,
        wrong,
        pending,

        total: bank.length,
        autoGraded,

        answers,
        questions: bank,
        attemptNumber,
        reviewUnlocked,
        remainingTime: remaining,

        finishedAt: new Date().toISOString()
    };

    localStorage.setItem('qc_last', JSON.stringify(record));

    const history = JSON.parse(
        localStorage.getItem('qc_history') || '[]'
    );

    history.unshift({
        ...record,
        questions: undefined
    });

    localStorage.setItem('qc_history', JSON.stringify(history));

    location.href = 'result.html';
}
