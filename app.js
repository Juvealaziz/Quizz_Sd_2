
let selected = '';

const bank = window.QUIZ_DATA || {};

const subjectsEl = document.getElementById('subjects');
const nameEl = document.getElementById('studentName');
const levelEl = document.getElementById('studentLevel');
const classEl = document.getElementById('studentClass');
const startBtn = document.getElementById('startBtn');
const hint = document.getElementById('selectionHint');

const classOptions = {
    SD: ['1', '2', '3', '4', '5', '6'],
    SMP: ['7', '8', '9']
};

// Pilihan kelas berdasarkan jenjang
levelEl.addEventListener('change', function () {

    const level = this.value;

    // Reset kelas dan mapel
    classEl.innerHTML = '<option value="">Pilih kelas</option>';
    classEl.disabled = !level;

    selected = '';

    subjectsEl.innerHTML = '';

    if (!level) {
        subjectsEl.innerHTML =
            '<p class="hint">Pilih jenjang pendidikan terlebih dahulu.</p>';

        validate();
        return;
    }

    // Tampilkan kelas
    classOptions[level].forEach(kelas => {
        const option = document.createElement('option');

        option.value = kelas;
        option.textContent = `Kelas ${kelas}`;

        classEl.appendChild(option);
    });

    // Ambil data pelajaran sesuai jenjang
    const levelBank = bank[level] || {};

    if (!Object.keys(levelBank).length) {
        subjectsEl.innerHTML =
            '<p class="hint">Belum ada mata pelajaran untuk jenjang ini.</p>';

        validate();
        return;
    }

    // Tampilkan mata pelajaran
    Object.entries(levelBank).forEach(([key, subject]) => {

        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'subject';

        button.innerHTML = `
            <span class="emoji">${subject.emoji}</span>
            <span>
                ${subject.name}
                <small>${subject.questions.length} soal</small>
            </span>
        `;

        button.onclick = () => {

            selected = key;

            document.querySelectorAll('.subject').forEach(item => {
                item.classList.remove('selected');
            });

            button.classList.add('selected');

            validate();
        };

        subjectsEl.appendChild(button);
    });

    validate();
});

// Validasi
function validate() {

    startBtn.disabled = !(
        nameEl.value.trim() &&
        levelEl.value &&
        classEl.value &&
        selected
    );

    hint.textContent = startBtn.disabled
        ? 'Isi nama, jenjang, kelas, dan pilih pelajaran untuk mulai.'
        : 'Siap? Semangat mengerjakan!';
}

// Event input
nameEl.addEventListener('input', validate);
classEl.addEventListener('change', validate);

// Mulai quiz
startBtn.onclick = () => {

    if (startBtn.disabled) return;

    localStorage.setItem('qc_current', JSON.stringify({

        name: nameEl.value.trim(),

        level: levelEl.value,

        studentClass: classEl.value,

        subject: selected,

        startedAt: new Date().toISOString()

    }));

    location.href = 'quiz.html';
};

// Kondisi awal
classEl.disabled = true;

if (levelEl.value) {
    levelEl.dispatchEvent(new Event('change'));
} else {
    subjectsEl.innerHTML =
        '<p class="hint">Pilih jenjang pendidikan terlebih dahulu.</p>';
}

validate();
