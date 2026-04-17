// アプリのメインロジック
const app = document.getElementById('app')

let timerId = null
let endTime = 0
let isRunning = false
let confettiTimerId = null

app.innerHTML = `
  <div class="timer-card" id="timerCard">
    <h1>${CONFIG.appTitle}</h1>
    <p>分数と秒数を入力して、ラーメンをじっくり育てよう！</p>

    <div class="setup" id="settingWindow">
      <label>
        <input id="minutesInput" type="number" min="0" max="999" value="3" aria-label="分">
      </label>
      <label>
        <input id="secondsInput" type="number" min="0" max="59" value="0" aria-label="秒">
      </label>
    </div>

    <div class="time" id="timeDisplay">03:00</div>

    <div class="ramen-stage" id="ramenStage">
      <div class="bowl">
        <div class="bowl-rim"></div>
        <div class="soup" id="soup"></div>
        <div class="noodles" id="noodles"></div>
        <div class="toppings">
          <div class="chashu" id="chashu"></div>
          <div class="egg" id="egg"></div>
          <div class="nori" id="nori"></div>
        </div>
        <div class="steam s1"></div>
        <div class="steam s2"></div>
        <div class="steam s3"></div>
      </div>
    </div>

    <div class="setup">
      <button id="startBtn">スタート</button>
      <button id="resetBtn">リセット</button>
    </div>

    <p class="message" id="message">3分からスタートできます。</p>
  </div>
  <div class="party" id="party"></div>
  <div class="ready-burst" id="readyBurst"></div>
`

const settingWindow = document.getElementById('settingWindow')
const minutesInput = document.getElementById('minutesInput')
const secondsInput = document.getElementById('secondsInput')
const timeDisplay = document.getElementById('timeDisplay')
const startBtn = document.getElementById('startBtn')
const resetBtn = document.getElementById('resetBtn')
const message = document.getElementById('message')
const party = document.getElementById('party')
const timerCard = document.getElementById('timerCard')
const soup = document.getElementById('soup')
const noodles = document.getElementById('noodles')
const chashu = document.getElementById('chashu')
const egg = document.getElementById('egg')
const nori = document.getElementById('nori')
const readyBurst = document.getElementById('readyBurst')

const initialTotal = 180
let totalSecondsRunning = 0

function pad(num) {
  return String(num).padStart(2, '0')
}

function getTotalSeconds() {
  const minutes = Math.max(0, Number(minutesInput.value) || 0)
  const seconds = Math.max(0, Number(secondsInput.value) || 0)
  return minutes * 60 + seconds
}

function setDisplay(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds)
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  timeDisplay.textContent = `${pad(minutes)}:${pad(seconds)}`
}

function updateRamen(remainingSeconds, totalSeconds) {
  const progress = totalSeconds <= 0 ? 0 : 1 - remainingSeconds / totalSeconds
  const soupLevel = 18 + progress * 62
  const noodleHide = 72 - progress * 72
  const toppingOpacity = Math.min(1, progress * 1.25)

  soup.style.setProperty('--soup-level', `${soupLevel}%`)
  noodles.style.setProperty('--noodle-hide', `${Math.max(0, noodleHide)}%`)
  chashu.style.setProperty('--topping-opacity', toppingOpacity)
  egg.style.setProperty('--topping-opacity', toppingOpacity)
  nori.style.setProperty('--topping-opacity', toppingOpacity)

  if (progress > 0.75) {
    timerCard.classList.add('final-glow')
  } else {
    timerCard.classList.remove('final-glow')
  }
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
  isRunning = false
  startBtn.disabled = false
  minutesInput.disabled = false
  secondsInput.disabled = false
  settingWindow.classList.remove('hidden')
}

function createConfetti() {
  const colors = [CONFIG.mainColor, '#93c5fd', '#60a5fa', '#1d4ed8', '#ffffff', '#fbbf24']
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div')
    piece.className = 'confetti'
    piece.style.left = Math.random() * 100 + 'vw'
    piece.style.background = colors[Math.floor(Math.random() * colors.length)]
    piece.style.animationDelay = Math.random() * 0.4 + 's'
    piece.style.transform = `translateY(-20px) rotate(${Math.random() * 360}deg)`
    piece.style.width = 8 + Math.random() * 10 + 'px'
    piece.style.height = 10 + Math.random() * 16 + 'px'
    party.appendChild(piece)

    setTimeout(() => piece.remove(), 2500)
  }
}

function launchCrackers() {
  const launcher = document.createElement('div')
  launcher.className = 'cracker-launch'
  document.body.appendChild(launcher)

  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ffffff']
  for (let i = 0; i < 14; i++) {
    const piece = document.createElement('div')
    piece.className = 'cracker-piece'
    piece.style.setProperty('--x', `${-40 + Math.random() * 80}px`)
    piece.style.setProperty('--dx', `${-120 + Math.random() * 240}px`)
    piece.style.setProperty('--rotate', `${Math.random() * 360}deg`)
    piece.style.setProperty('--color', colors[Math.floor(Math.random() * colors.length)])
    piece.style.animationDelay = `${Math.random() * 0.15}s`
    launcher.appendChild(piece)
  }

  setTimeout(() => launcher.remove(), 1800)
}

function showBurstWord(text) {
  const word = document.createElement('div')
  word.className = 'burst-word'
  word.textContent = text
  readyBurst.appendChild(word)
  setTimeout(() => word.remove(), 900)
}

function celebrate() {
  timerCard.classList.add('celebrate')
  message.textContent = 'ラーメン完成！召し上がれ！'
  showBurstWord('ラーメン完成！召し上がれ！')
  createConfetti()
  launchCrackers()

  if (confettiTimerId) {
    clearInterval(confettiTimerId)
  }

  confettiTimerId = setInterval(() => {
    createConfetti()
    launchCrackers()
  }, 900)

  setTimeout(() => {
    timerCard.classList.remove('celebrate')
    timerCard.classList.remove('final-glow')
    clearInterval(confettiTimerId)
    confettiTimerId = null
  }, 5000)
}

function tick() {
  const now = Date.now()
  const remaining = Math.max(0, Math.ceil((endTime - now) / 1000))
  setDisplay(remaining)
  updateRamen(remaining, totalSecondsRunning)

  if (remaining <= 0) {
    stopTimer()
    celebrate()
  }
}

function startTimer() {
  if (isRunning) return

  const totalSeconds = getTotalSeconds()
  if (totalSeconds <= 0) {
    message.textContent = '1秒以上にしてね。'
    return
  }

  totalSecondsRunning = totalSeconds
  isRunning = true
  startBtn.disabled = true
  minutesInput.disabled = true
  secondsInput.disabled = true
  settingWindow.classList.add('hidden')
  message.textContent = 'じわじわ、ラーメンを作っているよ...'

  endTime = Date.now() + totalSeconds * 1000
  tick()
  timerId = setInterval(tick, 200)
}

function resetTimer() {
  stopTimer()
  if (confettiTimerId) {
    clearInterval(confettiTimerId)
    confettiTimerId = null
  }
  party.innerHTML = ''
  readyBurst.innerHTML = ''
  timerCard.classList.remove('celebrate')
  timerCard.classList.remove('final-glow')
  minutesInput.value = 3
  secondsInput.value = 0
  totalSecondsRunning = initialTotal
  setDisplay(initialTotal)
  updateRamen(0, initialTotal)
  message.textContent = '3分からスタートできます。'
}

startBtn.addEventListener('click', startTimer)
resetBtn.addEventListener('click', resetTimer)

minutesInput.addEventListener('input', () => {
  const total = getTotalSeconds()
  setDisplay(total)
})

secondsInput.addEventListener('input', () => {
  let sec = Number(secondsInput.value) || 0
  if (sec > 59) {
    const minutes = Number(minutesInput.value) || 0
    minutesInput.value = minutes + Math.floor(sec / 60)
    sec = sec % 60
    secondsInput.value = sec
  }
  const total = getTotalSeconds()
  setDisplay(total)
})

setDisplay(initialTotal)
updateRamen(0, initialTotal)