const result = JSON.parse(
    localStorage.getItem('qc_last') || 'null'
);

const $ = id => document.getElementById(id);

if (!result) {
    location.href = 'index.html';
} else {
    // Nama siswa
    $('greeting').textContent =
        `Hebat, ${result.name || 'Kamu'}!`;

    // Nilai dan statistik
    $('score').textContent = result.score ?? 0;
    $('correct').textContent = result.correct ?? 0;
    $('wrong').textContent = result.wrong ?? 0;
    $('total').textContent = result.total ?? 0;

    // Pesan hasil
    const score = Number(result.score || 0);

    if (score >= 90) {
        $('resultMessage').textContent =
            'Luar biasa! Pertahankan prestasimu!';
    } else if (score >= 75) {
        $('resultMessage').textContent =
            'Bagus! Terus tingkatkan kemampuanmu!';
    } else {
        $('resultMessage').textContent =
            'Jangan menyerah. Yuk, belajar lagi dan coba kembali!';
    }

    // Tampilkan tombol review jika sudah selesai mengerjakan
    const reviewBtn = $('reviewBtn');

    if (result.reviewUnlocked === true) {
        reviewBtn.hidden = false;
    } else {
        reviewBtn.hidden = true;
    }
}
