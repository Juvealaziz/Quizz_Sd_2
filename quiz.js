
const current = JSON.parse(localStorage.getItem('qc_current') || 'null');

let bank = [];
let index = 0;
let selected = null;
let answers = [];
let remaining = 300;
let timerId;

const $ = id => document.getElementById(id);

if (!current) {
    location.href = 'index.html';
} else {

    const data = window.QUIZ_DATA || {};

    // Ambil soal berdasarkan jenjang, kelas, dan mata pelajaran
    const subjectData =
        data[current.level]?.[String(current.studentClass)]?.[current.subject];

    if (!subjectData || !subjectData.questions?.length) {

        $('questionText').textContent =
            'Data soal tidak ditemukan. Silakan kembali ke beranda.';

    } else {

        bank = subjectData.questions;

        $('subjectName').textContent = subjectData.name;

        // Tampilkan informasi siswa jika elemennya tersedia
        if ($('levelName')) {
            $('levelName').textContent = current.level;
        }

        if ($('className')) {
            $('className').textContent = `Kelas ${current.studentClass}`;
        }

        render();

        updateTimer();

        timerId = setInterval(tick, 1000);
    }
}

// Timer
function updateTimer() {

    $('timer').textContent =
        `⏱ ${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
}

function tick() {

    remaining--;

    updateTimer();

    if (remaining <= 0) {
        clearInterval(timerId);
        finish();
    }
}

// Tampilkan soal
function render() {

    selected = null;

    $('nextBtn').disabled = true;

    $('feedback').textContent = 'Pilih jawabanmu.';

    $('questionText').textContent = bank[index].q;

    $('questionCount').textContent =
        `Soal ${index + 1} dari ${bank.length}`;

    $('progressBar').style.width =
        `${((index + 1) / bank.length) * 100}%`;

    $('nextBtn').textContent =
        index === bank.length - 1
            ? 'Lihat hasil 🎉'
            : 'Berikutnya →';

    $('options').innerHTML = '';

    bank[index].options.forEach((opt, i) => {

        const button = document.createElement('button');

        button.className = 'option';

        button.innerHTML = `
            <span class="letter">${'ABCD'[i]}</span>
            ${opt}
        `;

        button.onclick = () => choose(i, button);

        $('options').appendChild(button);
    });
}

// Pilih jawaban
function choose(i, element) {

    selected = i;

    document.querySelectorAll('.option').forEach(button => {
        button.classList.remove('chosen');
    });

    element.classList.add('chosen');

    $('nextBtn').disabled = false;

    $('feedback').textContent =
        'Jawaban dipilih. Tekan Berikutnya.';
}

// Tombol berikutnya
$('nextBtn').onclick = () => {

    if (selected === null) return;

    answers[index] = selected;

    index++;

    if (index >= bank.length) {
        finish();
    } else {
        render();
    }
};

// Selesaikan quiz
function finish() {

    clearInterval(timerId);

    const correct = answers.reduce((total, answer, i) => {
        return total + (answer === bank[i].answer ? 1 : 0);
    }, 0);

    const record = {

        ...current,

        score: Math.round((correct / bank.length) * 100),

        correct,

        wrong: bank.length - correct,

        total: bank.length,

        answers,

        questions: bank,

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
