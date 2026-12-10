const chatBox = document.getElementById('chat-box');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const timerEl = document.getElementById('timer');
const resultModal = document.getElementById('result-modal');
const resultTitle = document.getElementById('result-title');
const resultDesc = document.getElementById('result-desc');

let conversationHistory = [];
let sessionIdentity = Math.random() < 0.5 ? 'AI' : 'HUMAN'; // Identitas rahasia sesi ini
let timeLeft = 120;
let timerInterval;
let isGameOver = false;

function startTimer() {
  clearInterval(timerInterval);
  timeLeft = 120;
  timerInterval = setInterval(() => {
    timeLeft--;
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      appendMessage('system', 'WAKTU HABIS! Segera tentukan kesimpulanmu di bawah.');
      userInput.disabled = true;
      sendBtn.disabled = true;
    }
  }, 1000);
}

function appendMessage(role, text) {
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isGameOver) return;

  const text = userInput.value.trim();
  if (!text) return;

  appendMessage('user', text);
  userInput.value = '';
  userInput.disabled = true;
  sendBtn.disabled = true;

  conversationHistory.push({ role: 'user', content: text });

  // Simulasi typing indicator
  const typingDiv = document.createElement('div');
  typingDiv.className = 'msg system';
  typingDiv.textContent = '> Subjek sedang mengetik...';
  chatBox.appendChild(typingDiv);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: conversationHistory,
        personaType: sessionIdentity
      })
    });

    const data = await res.json();
    chatBox.removeChild(typingDiv);

    if (data.reply) {
      // Simulasi jeda ketik manusiawi agar tidak instan
      const delay = Math.min(Math.max(data.reply.length * 35, 800), 3000);
      setTimeout(() => {
        appendMessage('target', data.reply);
        conversationHistory.push({ role: 'assistant', content: data.reply });
        if (timeLeft > 0 && !isGameOver) {
          userInput.disabled = false;
          sendBtn.disabled = false;
          userInput.focus();
        }
      }, delay);
    } else {
      appendMessage('system', 'ERROR: Koneksi ke subjek terputus.');
      userInput.disabled = false;
      sendBtn.disabled = false;
    }
  } catch (err) {
    chatBox.removeChild(typingDiv);
    appendMessage('system', 'ERROR: Gagal menghubungi server node.');
    userInput.disabled = false;
    sendBtn.disabled = false;
  }
});

function submitVerdict(guess) {
  if (isGameOver) return;
  isGameOver = true;
  clearInterval(timerInterval);

  const isCorrect = guess === sessionIdentity;
  resultTitle.textContent = isCorrect ? '[ AKSES DITERIMA: TEBAKAN BENAR ]' : '[ AKSES DITOLAK: TEBAKAN SALAH ]';
  resultTitle.style.color = isCorrect ? 'var(--neon-green)' : 'var(--alert-red)';

  const identityLabel = sessionIdentity === 'HUMAN' 
    ? 'MANUSIA (Simulasi Persona Manusia Indonesia)' 
    : 'AI / BOT (Sistem Kecerdasan Buatan)';

  resultDesc.innerHTML = `Kamu menebak: <strong>${guess}</strong>.<br>Identitas asli subjek adalah: <strong>${identityLabel}</strong>.`;
  resultModal.classList.remove('hidden');
}

function resetGame() {
  conversationHistory = [];
  sessionIdentity = Math.random() < 0.5 ? 'AI' : 'HUMAN';
  isGameOver = false;
  userInput.disabled = false;
  sendBtn.disabled = false;
  resultModal.classList.add('hidden');
  chatBox.innerHTML = `
    <div class="msg system">
      &gt; Sesi baru diinisialisasi...<br>
      &gt; Subjek acak terhubung. Mulai interogasi!
    </div>
  `;
  startTimer();
}

startTimer();
