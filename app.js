let selected='';
const bank=window.QUIZ_DATA||{};
const subjectsEl=document.getElementById('subjects'),nameEl=document.getElementById('studentName'),classEl=document.getElementById('studentClass'),startBtn=document.getElementById('startBtn'),hint=document.getElementById('selectionHint');
if (!Object.keys(bank).length) { hint.textContent='Data pelajaran belum termuat. Pastikan js/questions.js ikut di-upload.'; }
else { Object.entries(bank).forEach(([key,s])=>{const b=document.createElement('button');b.type='button';b.className='subject';b.innerHTML=`<span class="emoji">${s.emoji}</span><span>${s.name}<small>${s.questions.length} soal</small></span>`;b.onclick=()=>{selected=key;document.querySelectorAll('.subject').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');validate()};subjectsEl.appendChild(b)}); }
function validate(){startBtn.disabled=!(nameEl.value.trim()&&classEl.value&&selected);hint.textContent=startBtn.disabled?'Isi nama, kelas, dan pilih pelajaran untuk mulai.':'Siap? Semangat mengerjakan!';}
nameEl.addEventListener('input',validate);classEl.addEventListener('change',validate);
startBtn.onclick=()=>{localStorage.setItem('qc_current',JSON.stringify({name:nameEl.value.trim(),studentClass:classEl.value,subject:selected,startedAt:new Date().toISOString()}));location.href='quiz.html'};