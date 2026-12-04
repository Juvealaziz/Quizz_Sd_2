const result = JSON.parse(
    localStorage.getItem('qc_last') || 'null'
);

const container = document.getElementById('reviewContainer');

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined && text !== null) {
        element.textContent = text;
    }

    return element;
}

function getQuestionText(question) {
    return question.question ||
        question.text ||
        question.title ||
        question.prompt ||
        'Teks soal tidak tersedia';
}

function getType(question) {
    const type = (question.type || '').toLowerCase();

    if (['essay', 'uraian', 'esai'].includes(type)) {
        return 'essay';
    }

    if (['pgk', 'multiple', 'multiple_choice'].includes(type)) {
        return 'pgk';
    }

    if (!Array.isArray(question.options)) {
        return 'essay';
    }

    return 'pg';
}

function getOptionText(option) {
    if (typeof option === 'object' && option !== null) {
        return option.text || option.label || option.value || '';
    }

    return String(option);
}

function getAnswerText(question, answer) {
    if (answer === null || answer === undefined || answer === '') {
        return 'Tidak dijawab';
    }

    const options = question.options || [];

    if (Array.isArray(answer)) {
        return answer
            .map(index => options[index] !== undefined
                ? getOptionText(options[index])
                : '')
            .filter(Boolean)
            .join(', ') || 'Tidak dijawab';
    }

    if (typeof answer === 'number') {
        return options[answer] !== undefined
            ? getOptionText(options[answer])
            : 'Tidak dijawab';
    }

    return String(answer);
}

function getCorrectAnswerText(question) {
    const answer = question.answer;

    if (answer === null || answer === undefined) {
        return question.answerGuide ||
            question.answer_guide ||
            'Kunci jawaban belum tersedia.';
    }

    if (Array.isArray(answer)) {
        return answer
            .map(index => question.options?.[index] !== undefined
                ? getOptionText(question.options[index])
                : '')
            .filter(Boolean)
            .join(', ') || 'Kunci jawaban belum tersedia.';
    }

    if (typeof answer === 'number') {
        return question.options?.[answer] !== undefined
            ? getOptionText(question.options[answer])
            : 'Kunci jawaban belum tersedia.';
    }

    return String(answer);
}

function isCorrect(question, studentAnswer) {
    const type = getType(question);

    if (type === 'essay') {
        return null;
    }

    if (studentAnswer === null || studentAnswer === undefined) {
        return false;
    }

    if (type === 'pgk') {
        if (!Array.isArray(studentAnswer) ||
            !Array.isArray(question.answer)) {
            return false;
        }

        const student = [...studentAnswer].sort((a, b) => a - b);
        const correct = [...question.answer].sort((a, b) => a - b);

        return JSON.stringify(student) === JSON.stringify(correct);
    }

    return studentAnswer === question.answer;
}

function renderReview() {
    if (!result || !Array.isArray(result.questions)) {
        container.appendChild(
            createElement(
                'div',
                'empty-review',
                'Data review tidak ditemukan. Silakan kerjakan kuis kembali.'
            )
        );
        return;
    }

    if (result.reviewUnlocked !== true) {
        container.appendChild(
            createElement(
                'div',
                'empty-review',
                'Review jawaban belum tersedia.'
            )
        );
        return;
    }

    const questions = result.questions;
    const answers = result.answers || [];

    document.getElementById('reviewInfo').textContent =
        `${result.subject || 'Kuis'} • ${questions.length} soal`;

    questions.forEach((question, index) => {
        const studentAnswer = answers[index];
        const type = getType(question);
        const correct = isCorrect(question, studentAnswer);

        const card = createElement('article', 'review-card');

        card.appendChild(
            createElement(
                'div',
                'review-number',
                `Soal ${index + 1}`
            )
        );

        card.appendChild(
            createElement(
                'div',
                'review-question',
                getQuestionText(question)
            )
        );

        if (question.image) {
            const img = document.createElement('img');
            img.src = question.image;
            img.alt = 'Gambar soal';
            img.className = 'review-image';
            card.appendChild(img);
        }

        if (type !== 'essay' && Array.isArray(question.options)) {
            const options = createElement('div', 'review-options');

            question.options.forEach((option, optionIndex) => {
                const optionElement = createElement(
                    'div',
                    'review-option',
                    `${String.fromCharCode(65 + optionIndex)}. ${getOptionText(option)}`
                );

                const isCorrectOption = Array.isArray(question.answer)
                    ? question.answer.includes(optionIndex)
                    : question.answer === optionIndex;

                const isStudentOption = Array.isArray(studentAnswer)
                    ? studentAnswer.includes(optionIndex)
                    : studentAnswer === optionIndex;

                if (isCorrectOption) {
                    optionElement.classList.add('correct-answer');
                    optionElement.textContent += ' ✓ Kunci jawaban';
                } else if (isStudentOption) {
                    optionElement.classList.add('student-wrong');
                    optionElement.textContent += ' ✗ Jawaban kamu';
                }

                options.appendChild(optionElement);
            });

            card.appendChild(options);
        }

        if (type === 'essay') {
            const essayBox = createElement('div', 'review-answer');

            essayBox.appendChild(
                createElement('p', '', 'Jawaban kamu:')
            );

            essayBox.appendChild(
                createElement(
                    'p',
                    '',
                    studentAnswer || 'Tidak dijawab'
                )
            );

            essayBox.appendChild(
                createElement('p', '', 'Pedoman jawaban:')
            );

            essayBox.appendChild(
                createElement(
                    'p',
                    '',
                    question.answerGuide ||
                    question.answer_guide ||
                    'Pedoman jawaban belum tersedia.'
                )
            );

            card.appendChild(essayBox);

            card.appendChild(
                createElement(
                    'span',
                    'review-status status-pending',
                    'Perlu diperiksa'
                )
            );
        } else {
            card.appendChild(
                createElement(
                    'span',
                    `review-status ${correct ? 'status-correct' : 'status-wrong'}`,
                    correct ? '✓ Jawaban benar' : '✗ Jawaban salah'
                )
            );

            const answerBox = createElement('div', 'review-answer');

            answerBox.appendChild(
                createElement(
                    'p',
                    '',
                    `Jawaban kamu: ${getAnswerText(question, studentAnswer)}`
                )
            );

            answerBox.appendChild(
                createElement(
                    'p',
                    '',
                    `Kunci jawaban: ${getCorrectAnswerText(question)}`
                )
            );

            card.appendChild(answerBox);
        }

        if (question.explanation) {
            const explanation = createElement('div', 'review-answer');

            explanation.appendChild(
                createElement('p', '', 'Pembahasan:')
            );

            explanation.appendChild(
                createElement('p', '', question.explanation)
            );

            card.appendChild(explanation);
        }

        container.appendChild(card);
    });
}

renderReview();
