import './style.css'
import pdfjsWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { initAnalytics, track } from './analytics.js'
import { mountMiniTetris } from './mini-tetris.js'
import { mountFeedbackForm } from './feedback-form.js'
import {
  qualifiesForBoard,
  renderLeaderboard,
  submitScore,
} from './tetris-leaderboard.js'
import { finalizeTopicContent, mapActiveLearningSection } from './topic-mapping.js'

const log = (...args) => console.log('[CP Worksheet]', ...args)
const logError = (...args) => console.error('[CP Worksheet]', ...args)

const loadPdfJs = async () => {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl
  return pdfjsLib
}

const app = document.querySelector('#app')

app.innerHTML = `
  <main class="shell">
    <aside class="graduation-banner" aria-labelledby="graduation-title">
      <svg class="graduation-balloons" viewBox="0 0 44 66" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
          <path d="M10 40v6h4v6h4v6h3v6M23 27v10h-3v10h3v10h-2v7M36 42v5h-5v6h-6v6h-4v5" fill="none" stroke="#9cabc8" stroke-width="1" />
          <g transform="translate(1 14)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#f6bd43" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#d99b28" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#d99b28" />
          </g>
          <g transform="translate(28 16)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#29b6ac" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#178f91" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#178f91" />
          </g>
          <g transform="translate(15 1)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#467be8" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#2e57bc" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#2e57bc" />
          </g>
          <path d="M2 45h2v3H2ZM36 39h3v2h-3ZM28 56h2v3h-2Z" fill="#f6bd43" />
          <path d="M4 5h2v2H4ZM39 51h2v2h-2Z" fill="#29b6ac" />
        </svg>
      <div class="graduation-copy">
        <img class="graduation-logo" src="./downstate-horizontal.svg" alt="SUNY Downstate Health Sciences University" width="1700" height="600" />
        <h2 id="graduation-title">Congratulations!</h2>
        <p class="graduation-class">SUNY Downstate’s<br />Accelerated Nursing Class of 2026</p>
        <p class="graduation-quote">“One more and it’s done.”</p>
      </div>
      <svg class="graduation-balloons graduation-balloons-right" viewBox="0 0 44 66" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
          <path d="M10 40v6h4v6h4v6h3v6M23 27v10h-3v10h3v10h-2v7M36 42v5h-5v6h-6v6h-4v5" fill="none" stroke="#9cabc8" stroke-width="1" />
          <g transform="translate(1 14)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#f27990" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#d65277" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#d65277" />
          </g>
          <g transform="translate(28 16)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#a27ade" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#8055bf" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#8055bf" />
          </g>
          <g transform="translate(15 1)">
            <path d="M5 0h6v1h3v2h1v3h1v9h-1v3h-2v3h-2v2H5v-2H3v-3H1v-3H0V6h1V3h1V1h3Z" fill="#467be8" />
            <path d="M14 6h2v9h-1v3h-2v3h-2v2H7v-2h3v-2h2v-3h1V9h1Z" fill="#2e57bc" />
            <path d="M4 4h3v2H5v3H3V6h1Z" fill="#fff" fill-opacity=".7" />
            <path d="M7 23h2v2h1v1H6v-1h1Z" fill="#2e57bc" />
          </g>
          <path d="M2 45h2v3H2ZM36 39h3v2h-3ZM28 56h2v3h-2Z" fill="#f27990" />
          <path d="M4 5h2v2H4ZM39 51h2v2h-2Z" fill="#a27ade" />
        </svg>
    </aside>
    <div class="device-frame">
      <div class="topbar">
        <p class="topbar-meta">Live web app</p>
      </div>

      <header class="hero">
        <p class="eyebrow">Critical Points Machine</p>
        <h1>Worksheet<br /><span class="title-accent">Formatter</span></h1>
        <p class="lede">
          We help with the busywork: report headers into the form.<br />
          You still think through and write the three critical points.
        </p>
      </header>

      <details class="guide">
        <summary class="guide-summary">
          <span class="guide-summary-label">How it works</span>
        </summary>
        <div class="guide-body">
          <p class="guide-lead">
            This does not write your critical points. It formats Category, Sub Concept, and Content
            from your ATI report so you can focus on the thinking. Then you download your worksheets.
          </p>
        </div>
      </details>

      <section class="tryout">
        <p class="tryout-kicker">Try a sample</p>
        <p class="tryout-title">Want to see the easy part?</p>
        <p class="tryout-copy">
          Grab a practice ATI report (no names). Upload it below, fill the headers, then you write
          the points. Same flow as a real assignment.
        </p>
        <button id="loadSampleReport" type="button" class="tryout-cta tryout-cta-bounce">
          Download practice ATI report
        </button>
      </section>

      <section class="section control-grid tool-start">
        <div>
          <p class="section-kicker">Start here</p>
          <p class="section-title">ATI Report PDF</p>
        </div>
        <p class="template-note">
          Drop or choose your report, then fill the headers. The critical points are still yours to write.
        </p>
        <label class="file-field" id="sourceReportDropzone">
          <span class="file-field-copy">
            <span class="file-field-title">Drop ATI report PDF here</span>
            <span class="file-field-hint">or click to choose a file</span>
          </span>
          <span class="visually-hidden">Choose ATI report PDF</span>
          <input id="sourceReport" type="file" accept=".pdf,application/pdf" />
        </label>
        <button id="extractFromReport" type="button">Fill headers from report</button>
        <p id="status" aria-live="polite"></p>
      </section>

      <section class="section control-grid" id="worksheetHintCard">
        <div>
          <p class="section-kicker">Worksheets</p>
          <p class="section-title">Waiting</p>
        </div>
        <p id="worksheetHint">
          After headers are filled, your three worksheets show up here. Add your own critical points, then save.
        </p>
      </section>

      <section id="worksheetCards" class="worksheets-grid is-hidden"></section>

      <section class="section control-grid">
        <div>
          <p class="section-kicker">Save</p>
          <p class="section-title">Three Worksheets<br /><span class="title-line">One PDF</span></p>
        </div>
        <p class="template-note">Review P1–P3 (including the points you wrote), then save them together.</p>
        <button id="generateCombined" class="download-button" type="button">
          <span class="download-label">Download pages 1–3</span>
          <span class="download-kind">PDF</span>
        </button>
      </section>

      <section class="section control-grid human-check">
        <div>
          <p class="section-kicker">Before you submit</p>
          <p class="section-title">Check your work</p>
        </div>
        <p class="template-note">
          This tool only formats. The critical points are your thinking. Make sure they look right,
          and compare with the official reference grading criteria below.
        </p>
        <a
          class="button-link"
          href="./exemplar-3-critical-points.pdf"
          download="exemplar-3-critical-points.pdf"
        >Download Official Reference Grading Criteria</a>
        <div class="stg-break">
          <button type="button" id="stgBreakToggle" class="stg-break-toggle" aria-expanded="false" aria-controls="stgPlay">
            <span class="stg-break-hint" aria-hidden="true">
              <img class="stg-break-hint-img" src="./tetris-hint.png" alt="" width="40" height="40" />
              <span class="stg-break-hint-gif">
                <span></span><span></span><span></span><span></span>
              </span>
            </span>
            <span class="stg-break-copy">
              <span class="stg-break-kicker">Break room</span>
              <span id="stgBreakToggleLabel" class="stg-break-label">Enjoy a game</span>
            </span>
          </button>
          <div id="stgPlay" class="stg-play is-collapsed" hidden>
            <p class="stg-play-note stg-play-note-desktop">
              ← → move · Space rotate · ↓ soft · ↑ drop · C hold
            </p>
            <p class="stg-play-note stg-play-note-touch">
              Use the pad · Hold swaps the piece
            </p>
            <div class="stg-play-board">
              <canvas id="miniTetris" width="160" height="256" tabindex="0" aria-label="Break room Tetris"></canvas>
              <div class="stg-play-side">
                <div class="stg-play-meta">
                  <p class="stg-play-score">Score <span id="miniTetrisScore">0</span></p>
                  <div class="stg-hold">
                    <span class="stg-hold-label">Hold</span>
                    <canvas id="miniTetrisHold" width="48" height="48" aria-label="Held piece"></canvas>
                  </div>
                  <button type="button" id="miniTetrisStart" class="stg-play-btn">Play</button>
                  <button type="button" id="miniTetrisReset" class="stg-play-btn stg-play-reset">Reset</button>
                </div>
                <div class="stg-play-pad" aria-label="Touch controls">
                  <button type="button" class="stg-pad-btn" data-tetris="left" aria-label="Move left">←</button>
                  <button type="button" class="stg-pad-btn" data-tetris="rotate" aria-label="Rotate">↻</button>
                  <button type="button" class="stg-pad-btn" data-tetris="right" aria-label="Move right">→</button>
                  <button type="button" class="stg-pad-btn" data-tetris="hold" aria-label="Hold">H</button>
                  <button type="button" class="stg-pad-btn" data-tetris="soft" aria-label="Soft drop">↓</button>
                  <button type="button" class="stg-pad-btn" data-tetris="hard" aria-label="Hard drop">⇓</button>
                </div>
              </div>
            </div>
            <div class="stg-board">
              <p class="stg-board-title">Leaderboard</p>
              <ol id="miniTetrisBoard" class="stg-board-list"></ol>
              <p id="miniTetrisBoardStatus" class="stg-board-status" role="status"></p>
              <form id="miniTetrisScoreForm" class="stg-board-form is-hidden" hidden>
                <p class="stg-board-label">Score <span id="miniTetrisPendingScore">0</span></p>
                <div class="stg-initials" id="stgInitials">
                  <div class="stg-initial is-active" data-slot="0">
                    <button type="button" class="stg-initial-nudge" data-slot="0" data-dir="-1" aria-label="Previous letter for initial 1">↑</button>
                    <button type="button" class="stg-initial-letter" data-slot="0">A</button>
                    <button type="button" class="stg-initial-nudge" data-slot="0" data-dir="1" aria-label="Next letter for initial 1">↓</button>
                  </div>
                  <span class="stg-initial-dot" aria-hidden="true">.</span>
                  <div class="stg-initial" data-slot="1">
                    <button type="button" class="stg-initial-nudge" data-slot="1" data-dir="-1" aria-label="Previous letter for initial 2">↑</button>
                    <button type="button" class="stg-initial-letter" data-slot="1">A</button>
                    <button type="button" class="stg-initial-nudge" data-slot="1" data-dir="1" aria-label="Next letter for initial 2">↓</button>
                  </div>
                  <span class="stg-initial-dot" aria-hidden="true">.</span>
                  <div class="stg-initial" data-slot="2">
                    <button type="button" class="stg-initial-nudge" data-slot="2" data-dir="-1" aria-label="Previous letter for initial 3">↑</button>
                    <button type="button" class="stg-initial-letter" data-slot="2">A</button>
                    <button type="button" class="stg-initial-nudge" data-slot="2" data-dir="1" aria-label="Next letter for initial 3">↓</button>
                  </div>
                  <button type="submit" class="stg-play-btn">Save</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section class="contact-note" id="feedback">
        <p>A blurb or a picture is enough. Everything here is optional, and it helps when something needs fixing.</p>
        <p>Leave your email if you’d like a follow-up on an issue.</p>
        <details class="feedback-panel" id="feedbackPanel">
          <summary class="feedback-summary">
            <span class="feedback-summary-label">Send feedback</span>
          </summary>
          <form id="feedbackForm" class="feedback-form" novalidate>
            <label>
              Blurb
              <textarea id="feedbackBlurb" name="blurb" rows="4" maxlength="4000" placeholder="What should I know?"></textarea>
            </label>
            <label>
              Picture or PDF
              <span class="feedback-drop" id="feedbackDrop">
                <span class="feedback-drop-copy">
                  <span class="feedback-drop-title" id="feedbackFileName">Choose a picture or PDF</span>
                  <span class="feedback-drop-hint" id="feedbackFileHint">Optional</span>
                </span>
                <input
                  id="feedbackFile"
                  name="file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.heic,.heif,.pdf"
                />
              </span>
            </label>
            <label>
              Email (optional)
              <input
                id="feedbackContact"
                name="email"
                type="email"
                maxlength="200"
                autocomplete="email"
                placeholder="For a follow-up"
              />
            </label>
            <input class="feedback-honey" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="feedback-actions">
              <button id="feedbackSend" type="submit">Send</button>
            </div>
            <p id="feedbackStatus" class="feedback-status" role="status" aria-live="polite"></p>
          </form>
        </details>
      </section>

      <footer class="dev-credit">
        <div class="dev-credit-copy">
          <p class="dev-credit-label">Developed by G.</p>
          <p class="dev-credit-note">“Let's make life a little easier.”</p>
        </div>
        <img class="dev-credit-logo" src="./stg-logo.png" alt="" width="56" height="56" />
      </footer>
    </div>
  </main>
`

const statusEl = document.querySelector('#status')
const sourceReportEl = document.querySelector('#sourceReport')
const sourceReportDropzoneEl = document.querySelector('#sourceReportDropzone')
const extractButtonEl = document.querySelector('#extractFromReport')
const loadSampleReportEl = document.querySelector('#loadSampleReport')
const worksheetCardsEl = document.querySelector('#worksheetCards')
const worksheetHintCardEl = document.querySelector('#worksheetHintCard')
const generateCombinedButtonEl = document.querySelector('#generateCombined')

const stgBreakToggleEl = document.querySelector('#stgBreakToggle')
const stgBreakToggleLabelEl = document.querySelector('#stgBreakToggleLabel')
const miniTetrisBoardEl = document.querySelector('#miniTetrisBoard')
const miniTetrisScoreFormEl = document.querySelector('#miniTetrisScoreForm')
const miniTetrisPendingScoreEl = document.querySelector('#miniTetrisPendingScore')
const miniTetrisBoardStatusEl = document.querySelector('#miniTetrisBoardStatus')
const stgInitialsEl = document.querySelector('#stgInitials')

const INITIAL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
let initials = ['A', 'A', 'A']
let activeInitial = 0
let pendingTetrisTicket = null

const paintInitials = () => {
  stgInitialsEl?.querySelectorAll('.stg-initial').forEach((slotEl) => {
    const slot = Number(slotEl.getAttribute('data-slot'))
    const letter = initials[slot] || 'A'
    slotEl.classList.toggle('is-active', slot === activeInitial)
    const letterEl = slotEl.querySelector('.stg-initial-letter')
    if (letterEl) {
      letterEl.textContent = letter
      letterEl.setAttribute('aria-label', `Initial ${slot + 1}, ${letter}`)
    }
  })
}

const setActiveInitial = (slot) => {
  activeInitial = (slot + 3) % 3
  paintInitials()
}

const setInitialLetter = (slot, letter) => {
  const next = String(letter || '').toUpperCase()
  if (!INITIAL_LETTERS.includes(next)) return
  initials[slot] = next
  setActiveInitial(slot)
}

const cycleInitial = (slot, direction) => {
  const current = INITIAL_LETTERS.indexOf(initials[slot] || 'A')
  const next = (current + direction + INITIAL_LETTERS.length) % INITIAL_LETTERS.length
  initials[slot] = INITIAL_LETTERS[next]
  setActiveInitial(slot)
}

const resetInitials = () => {
  initials = ['A', 'A', 'A']
  activeInitial = 0
  paintInitials()
}

const focusActiveInitial = () => {
  stgInitialsEl
    ?.querySelector(`.stg-initial[data-slot="${activeInitial}"] .stg-initial-letter`)
    ?.focus({ preventScroll: true })
}

const setBreakToggleLabel = (isOpen) => {
  if (stgBreakToggleLabelEl) {
    stgBreakToggleLabelEl.textContent = isOpen ? 'Hide the game' : 'Enjoy a game'
  }
}

const hideScoreForm = () => {
  pendingTetrisTicket = null
  miniTetrisScoreFormEl?.classList.add('is-hidden')
  if (miniTetrisScoreFormEl) miniTetrisScoreFormEl.hidden = true
  if (miniTetrisBoardStatusEl) miniTetrisBoardStatusEl.textContent = ''
  resetInitials()
}

const showScoreForm = (ticket) => {
  pendingTetrisTicket = ticket
  resetInitials()
  if (miniTetrisPendingScoreEl) miniTetrisPendingScoreEl.textContent = String(ticket.score)
  miniTetrisScoreFormEl?.classList.remove('is-hidden')
  if (miniTetrisScoreFormEl) miniTetrisScoreFormEl.hidden = false
  if (miniTetrisBoardStatusEl) {
    miniTetrisBoardStatusEl.textContent = qualifiesForBoard(ticket.score)
      ? 'Looks board-worthy.'
      : 'Save it anyway if you want a clean personal mark — only top 10 stick.'
  }
  focusActiveInitial()
}

renderLeaderboard(miniTetrisBoardEl)

const miniTetris = mountMiniTetris({
  rootEl: document.querySelector('#stgPlay'),
  canvasEl: document.querySelector('#miniTetris'),
  holdCanvasEl: document.querySelector('#miniTetrisHold'),
  scoreEl: document.querySelector('#miniTetrisScore'),
  startBtnEl: document.querySelector('#miniTetrisStart'),
  restartBtnEl: document.querySelector('#miniTetrisReset'),
  toggleEl: stgBreakToggleEl,
  onGameOver: (ticket) => {
    if (!qualifiesForBoard(ticket.score)) {
      hideScoreForm()
      if (miniTetrisBoardStatusEl) {
        miniTetrisBoardStatusEl.textContent =
          ticket.score < 10
            ? 'Clear a few lines to post a score.'
            : `Score ${ticket.score} — not quite top 10 yet.`
      }
      return
    }
    showScoreForm(ticket)
  },
  onRunStart: () => {
    hideScoreForm()
    track('game-started')
  },
})

stgBreakToggleEl?.addEventListener('click', () => {
  // Runs after mini-tetris toggles aria-expanded.
  queueMicrotask(() => {
    const isOpen = stgBreakToggleEl.getAttribute('aria-expanded') === 'true'
    setBreakToggleLabel(isOpen)
    if (isOpen) track('break-opened')
    if (!isOpen) hideScoreForm()
  })
})

stgInitialsEl?.addEventListener('click', (event) => {
  const nudge = event.target.closest('.stg-initial-nudge')
  if (nudge) {
    const slot = Number(nudge.getAttribute('data-slot'))
    cycleInitial(slot, Number(nudge.getAttribute('data-dir')) || 1)
    focusActiveInitial()
    return
  }
  const letter = event.target.closest('.stg-initial-letter')
  if (!letter) return
  const slot = Number(letter.getAttribute('data-slot'))
  if (slot === activeInitial) cycleInitial(slot, 1)
  else setActiveInitial(slot)
  focusActiveInitial()
})

miniTetrisScoreFormEl?.addEventListener('keydown', (event) => {
  const key = event.key
  if (key === 'ArrowLeft') {
    event.preventDefault()
    setActiveInitial(activeInitial - 1)
    focusActiveInitial()
  } else if (key === 'ArrowRight') {
    event.preventDefault()
    setActiveInitial(activeInitial + 1)
    focusActiveInitial()
  } else if (key === 'ArrowUp') {
    event.preventDefault()
    cycleInitial(activeInitial, -1)
  } else if (key === 'ArrowDown') {
    event.preventDefault()
    cycleInitial(activeInitial, 1)
  } else if (/^[a-zA-Z]$/.test(key)) {
    event.preventDefault()
    setInitialLetter(activeInitial, key)
    if (activeInitial < 2) setActiveInitial(activeInitial + 1)
    focusActiveInitial()
  } else if (key === 'Enter') {
    event.preventDefault()
    miniTetrisScoreFormEl.requestSubmit()
  } else {
    return
  }
  event.stopPropagation()
})

miniTetrisScoreFormEl?.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!pendingTetrisTicket) return
  const result = submitScore(initials.join(''), pendingTetrisTicket)
  if (!result.ok) {
    if (miniTetrisBoardStatusEl) miniTetrisBoardStatusEl.textContent = result.error
    return
  }
  miniTetris.markSubmitted?.(pendingTetrisTicket.nonce)
  track('leaderboard-saved')
  renderLeaderboard(miniTetrisBoardEl)
  if (miniTetrisBoardStatusEl) {
    miniTetrisBoardStatusEl.textContent = `Saved — you’re #${result.rank}.`
  }
  pendingTetrisTicket = null
  miniTetrisScoreFormEl.classList.add('is-hidden')
  miniTetrisScoreFormEl.hidden = true
  resetInitials()
})

// Hard-force one card per row (guards against stale Safari stylesheet caching).
worksheetCardsEl.style.gridTemplateColumns = '1fr'

const setStatus = (text, isError = false) => {
  statusEl.textContent = text
  statusEl.classList.toggle('error', isError)
}

const setWorksheetEditorVisibility = (isVisible) => {
  worksheetCardsEl.classList.toggle('is-hidden', !isVisible)
  worksheetHintCardEl.classList.toggle('is-hidden', isVisible)
  generateCombinedButtonEl.disabled = !isVisible
}

let extractedExamName = ''
// Order matches common ATI major-area sequencing; optional rows (e.g. Psychosocial) may be
// omitted on some assessments — parsing uses only categories that actually appear in the PDF.
// ATI has renamed some labels across years (e.g. Safety…); keep current + legacy names.
const KNOWN_CATEGORIES = [
  'Management of Care',
  'Safety and Infection Prevention and Control',
  'Safety and Infection Control',
  'Health Promotion and Maintenance',
  'Psychosocial Integrity',
  'Basic Care and Comfort',
  'Pharmacological and Parenteral Therapies',
  'Reduction of Risk Potential',
  'Physiological Adaptation',
  'Clinical Judgment',
]

/** Same NCLEX area under different ATI report wordings. */
const CATEGORY_ALIAS_GROUPS = [
  ['Safety and Infection Prevention and Control', 'Safety and Infection Control'],
]

const categoryNameVariants = (category) => {
  const normalized = normalizeWhitespace(category)
  const variants = new Set([normalized])
  for (const group of CATEGORY_ALIAS_GROUPS) {
    if (group.some((name) => name.toLowerCase() === normalized.toLowerCase())) {
      for (const name of group) variants.add(name)
    }
  }
  return [...variants]
}

const worksheetConfigs = [
  {
    id: 'p1',
    title: 'Worksheet P1',
    defaults: {
      clientCareNeedCategory: '',
      subConcept: '',
      content: '',
      criticalPoint1: '',
      criticalPoint2: '',
      criticalPoint3: '',
    },
  },
  {
    id: 'p2',
    title: 'Worksheet P2',
    defaults: {
      clientCareNeedCategory: '',
      subConcept: '',
      content: '',
      criticalPoint1: '',
      criticalPoint2: '',
      criticalPoint3: '',
    },
  },
  {
    id: 'p3',
    title: 'Worksheet P3',
    defaults: {
      clientCareNeedCategory: '',
      subConcept: '',
      content: '',
      criticalPoint1: '',
      criticalPoint2: '',
      criticalPoint3: '',
    },
  },
]

// Baselines of the printed "1." / "2." / "3." labels. Each cell is ~51pt tall
// (top rule to bottom rule) and the blank template lays out four text lines
// on a ~12.6pt grid starting on that same baseline.
const CRITICAL_POINT_ROWS = [
  { label: 'CP1', bulletBaselineY: 437.35, boxBottomY: 397.15 },
  { label: 'CP2', bulletBaselineY: 386.35, boxBottomY: 346.01 },
  { label: 'CP3', bulletBaselineY: 335.21, boxBottomY: 294.89 },
]

const CRITICAL_POINT_TEXT_X = 100
const CRITICAL_POINT_TEXT_MAX_WIDTH = 430
const CRITICAL_POINT_FONT_SIZE = 11
const CRITICAL_POINT_LINE_HEIGHT = 12.2
// Four lines: the first sits on the bullet baseline, and the last stays
// above the cell's bottom rule (floor(50 / 12.2) === 4).
const CRITICAL_POINT_TEXT_MAX_HEIGHT = 50

const CATEGORY_TEXT_X = 118
const CATEGORY_TEXT_MAX_WIDTH = 450
const SUBCONCEPT_TEXT_X = 118
const SUBCONCEPT_TEXT_MAX_WIDTH = 450
const CONTENT_TEXT_X = 105
const CONTENT_TEXT_MAX_WIDTH = 480

const SHOW_CRITICAL_POINT_DEBUG_BOXES = false
const MAX_REPORT_SIZE_BYTES = 25 * 1024 * 1024
const MAX_REPORT_PAGES = 100
const MAX_REPORT_TEXT_LENGTH = 1_000_000

const slugifyFilenamePart = (text) =>
  text
    .normalize('NFKD')
    .replace(/[^\x00-\x7F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const extractExamName = (fullText) => {
  const normalized = normalizeWhitespace(fullText)
  const examPatterns = [
    /\bRN\s+[A-Za-z0-9/&,\-\s]+?\s+Online\s+Practice\s+\d{4}\s*[A-Z]\b/i,
    /\bRN\s+[A-Za-z0-9/&,\-\s]+?\s+Practice\s+\d{4}\s*[A-Z]\b/i,
  ]

  for (const pattern of examPatterns) {
    const match = normalized.match(pattern)
    if (match) return match[0].trim()
  }

  return ''
}

const normalizeWhitespace = (text) => text.replace(/\s+/g, ' ').trim()
/** PDF.js sometimes omits spaces between letters and digits — breaks Safari parsing. */
const normalizePdfLetterDigitGaps = (text) =>
  text
    .replace(/([A-Za-z])(\d)/g, '$1 $2')
    .replace(/(\d)([A-Za-z])/g, '$1 $2')

/**
 * One pass for text extracted via PDF.js (especially WebKit): collapse whitespace, fix glued
 * letter/digit pairs, split accidental camelCase merges (TherapeuticCommunication), and expand
 * common glued headings (TopicsToReview).
 */
const normalizePdfExtractedText = (text) => {
  const collapsed = String(text).replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim()
  const gapFixed = normalizePdfLetterDigitGaps(collapsed)
  const camelSplit = gapFixed.replace(/([a-z])([A-Z])/g, '$1 $2')
  return camelSplit.replace(/TopicsToReview/gi, 'Topics To Review').replace(/％/g, '%').trim()
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const formatError = (error) => (error instanceof Error ? error.message : String(error))

const findTopicsToReviewIndex = (fullText) => {
  // Prefer a real section heading, not footer copy like
  // "explanation of the Scores and Topics to Review sections".
  const headingRe = /Topics[\s\u00A0]*To[\s\u00A0]*Review(?!\s+sections?\b)/gim
  let match = headingRe.exec(fullText)
  while (match !== null) {
    if (match.index !== undefined) return match.index
    match = headingRe.exec(fullText)
  }
  return -1
}

/** Cut Topics blocks before page footers / score-interpretation sections. */
const findTopicsBlockEnd = (topicsTail) => {
  const markers = [
    topicsTail.search(/\bPlease\s+see\s+page\b/i),
    topicsTail.search(/\bScore\s+Explanation\s+and\s+Interpretation\b/i),
    topicsTail.search(/\bPriority\s+Setting\b/i),
    topicsTail.search(/\bThinking\s+Skills\b/i),
    topicsTail.search(/\bClinical\s+Areas\b/i),
    topicsTail.search(/\bPage\s+\d+\s+of\b/i),
    topicsTail.search(/\bOutcomes\b/),
  ].filter((idx) => idx >= 0)
  return markers.length ? Math.min(...markers) : topicsTail.length
}

/**
 * Keep only the short remediation content after a colon (e.g. "Access to the Internet"),
 * and stop before footer/page-2 score dumps or the next "Label: ..." topic line.
 */
const clipTopicContent = (rawContent, subConcept = '') => {
  let content = normalizeWhitespace(rawContent)
  if (!content) return ''

  const cutPoints = [
    content.search(/\bPlease\s+see\s+page\b/i),
    content.search(/\bScore\s+Explanation\s+and\s+Interpretation\b/i),
    content.search(/\bPage\s+\d+\s+of\b/i),
    content.search(/\bPriority\s+Setting\b/i),
    content.search(/\bThinking\s+Skills\b/i),
    content.search(/\bClinical\s+Areas\b/i),
    content.search(/\bQSEN\b/),
    content.search(/\bNo\s+of\s+Points\b/i),
  ].filter((idx) => idx >= 0)

  if (cutPoints.length) {
    content = content.slice(0, Math.min(...cutPoints)).trim()
  }

  // If more topics continue as "Same Sub Concept: next topic", keep only the first.
  if (subConcept) {
    const nextSame = content.search(new RegExp(`\\s${escapeRegExp(subConcept)}\\s*:`, 'i'))
    if (nextSame > 0) content = content.slice(0, nextSame).trim()
  }

  // Another continuing topic usually looks like "Title Case Words: more text".
  const nextTopicLine = content.search(/\s[A-Z][A-Za-z0-9/'&\-\s]{2,80}:\s+[A-Za-z]/)
  if (nextTopicLine > 0) {
    content = content.slice(0, nextTopicLine).trim()
  }

  return content.slice(0, 400).trim()
}

/** All section titles that can appear under Topics — used to slice the next block. */
const topicBoundaryLabels = () => [...new Set([...KNOWN_CATEGORIES])]

const extractTextFromPdf = async (file) => {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new Error('Choose a PDF report file first.')
  }
  if (!Number.isFinite(file.size) || file.size === 0) {
    throw new Error('The selected PDF is empty or could not be read.')
  }
  if (file.size > MAX_REPORT_SIZE_BYTES) {
    throw new Error('That PDF is too large. Choose a report under 25 MB.')
  }

  let loadingTask
  let pdf
  try {
    const pdfjsLib = await loadPdfJs()
    const bytes = new Uint8Array(await file.arrayBuffer())
    const header = new TextDecoder('latin1').decode(bytes.subarray(0, 1024))
    if (!/%PDF-\d\.\d/.test(header)) {
      throw new Error('The selected file does not contain a valid PDF header.')
    }

    loadingTask = pdfjsLib.getDocument({
      data: bytes,
      disableRange: true,
      disableStream: true,
      disableAutoFetch: true,
      disableWorker: true,
      isEvalSupported: false,
      useSystemFonts: true,
    })
    pdf = await loadingTask.promise
    if (!Number.isInteger(pdf.numPages) || pdf.numPages < 1) {
      throw new Error('The PDF does not contain any readable pages.')
    }
    if (pdf.numPages > MAX_REPORT_PAGES) {
      throw new Error('That PDF has too many pages. Choose a report with 100 pages or fewer.')
    }

    const pages = []
    let textLength = 0

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum)
      try {
        const textContent = await page.getTextContent()
        const pageText = textContent.items.map((item) => item.str).join('\n')
        textLength += pageText.length
        if (textLength > MAX_REPORT_TEXT_LENGTH) {
          throw new Error('That PDF contains too much text to process safely.')
        }
        pages.push(pageText)
      } finally {
        page.cleanup()
      }
    }

    const joined = pages.join('\n\n')
    return joined
  } catch (error) {
    logError('extractTextFromPdf failed', error instanceof Error ? error.name : 'Unknown error')
    throw new Error(
      `Could not read PDF text (often Safari/worker or a bad file). ${formatError(error)}`,
    )
  } finally {
    if (pdf) await pdf.destroy()
    else if (loadingTask) await loadingTask.destroy()
  }
}

const isPlausibleCategoryLabel = (label) => {
  const t = normalizeWhitespace(label)
  if (t.length < 3 || t.length > 130) return false
  if (/^[\d\s.%]+$/.test(t)) return false
  const lower = t.toLowerCase()
  if (
    /^(national|program|type|mean|individual|percentile|rank|score|sub-scale|points|items|note)\b/i.test(
      lower,
    )
  ) {
    return false
  }
  if (/\bpage\s+\d+\s+of\b/i.test(lower)) return false
  if (/\(%\s*correct\)/i.test(lower)) return false
  if (/\bindividual\s+score\b/i.test(lower)) return false
  if (/\bsub-scale\b/i.test(lower) && /\bpoints\b/i.test(lower)) return false
  return true
}

/** Last resort: pull `Label <points> <score>%` rows from a slice (Nurse’s Touch / communications). */
const parseLabeledPointsPercentRows = (slice) => {
  const re =
    /([A-Za-z][A-Za-z0-9\s,/'&\-\.]*?)\s+(\d{1,3})\s+(\d{1,3}(?:\.\d{1,4})?)\s*%/gi
  const seen = new Set()
  const scores = []
  let match = re.exec(slice)
  while (match !== null) {
    const category = normalizeWhitespace(match[1])
    const score = Number.parseFloat(match[3])
    const key = `${category}|${score}`
    if (
      Number.isFinite(score) &&
      score >= 0 &&
      score <= 100 &&
      isPlausibleCategoryLabel(category) &&
      !seen.has(key)
    ) {
      seen.add(key)
      scores.push({ category, score })
    }
    match = re.exec(slice)
  }
  return scores
}

const findMajorPerformanceAnchor = (text) => {
  const ordered = [
    /Individual\s+Performance\s+in\s+the\s+Major\s+Content\s+Areas/i,
    /Performance\s+in\s+the\s+Major\s+Content\s+Areas/i,
  ]
  for (const re of ordered) {
    const m = text.match(re)
    if (m && m.index !== undefined) return m
  }
  const loose = text.match(/\bMajor\s+Content\s+Areas\b/i)
  if (loose && loose.index !== undefined) {
    const winStart = Math.max(0, loose.index - 100)
    const window = text.slice(winStart, loose.index + 160)
    if (/\bSub-Scale\b/i.test(window) || /\bIndividual\b/i.test(window)) return loose
  }
  const subScale = text.match(
    /\bSub-Scale\b[\s\S]{0,500}?\bPoints\b[\s\S]{0,500}?\bScore\b/i,
  )
  if (subScale && subScale.index !== undefined) return subScale
  return null
}

/**
 * First real data row — not column headers like "National Program Type".
 * Uses earliest NCLEX label in text, else leftmost plausible percent row (skips merged headers).
 */
const findLeftmostPlausiblePercentRowIndex = (tableSlice, rowRegex) => {
  const flags = rowRegex.flags.includes('i') ? 'gi' : 'g'
  const re = new RegExp(rowRegex.source, flags)
  let match = re.exec(tableSlice)
  while (match !== null) {
    if (match[1] && isPlausibleCategoryLabel(match[1])) return match.index
    match = re.exec(tableSlice)
  }
  return -1
}

const findGenericTableDataStart = (tableSlice) => {
  let bestKnown = -1
  for (const category of KNOWN_CATEGORIES) {
    const re = new RegExp(escapeRegExp(category).replace(/\s+/g, '\\s+') + '\\s+\\d', 'i')
    const m = tableSlice.match(re)
    if (m && m.index !== undefined) {
      if (bestKnown === -1 || m.index < bestKnown) bestKnown = m.index
    }
  }

  const row3Re =
    /([A-Za-z][A-Za-z0-9\s,/'&\-\.]*?)\s+\d+\s+\d+\s+\d+(?:\.\d+)?%/i
  const row2Re =
    /([A-Za-z][A-Za-z0-9\s,/'&\-\.]*?)\s+\d+\s+\d+(?:\.\d+)?%/i

  let bestGeneric = findLeftmostPlausiblePercentRowIndex(tableSlice, row3Re)
  const row2Plausible = findLeftmostPlausiblePercentRowIndex(tableSlice, row2Re)
  if (row2Plausible !== -1 && (bestGeneric === -1 || row2Plausible < bestGeneric)) {
    bestGeneric = row2Plausible
  }

  if (bestKnown === -1) return bestGeneric === -1 ? 0 : bestGeneric
  if (bestGeneric === -1) return bestKnown
  return Math.min(bestKnown, bestGeneric)
}

const parseGenericCategoryScoresWithSlice = (tableSlice) => {
  const dataStart = findGenericTableDataStart(tableSlice)
  const body = tableSlice.slice(dataStart)
  const scores = []
  let pos = 0

  while (pos < body.length) {
    const rest = body.slice(pos)
    let m = rest.match(/^\s*(.+?)\s+(\d+)\s+(\d+)\s+(\d+(?:\.\d+)?)%/)
    let scoreGroup = 4
    if (!m) {
      m = rest.match(/^\s*(.+?)\s+(\d+)\s+(\d+(?:\.\d+)?)%/i)
      scoreGroup = 3
    }
    if (!m) break

    const category = normalizeWhitespace(m[1])
    const score = Number.parseFloat(m[scoreGroup])

    if (Number.isFinite(score) && score >= 0 && score <= 100 && isPlausibleCategoryLabel(category)) {
      scores.push({ category, score })
    }

    pos += m[0].length
  }

  return scores
}

/**
 * Last resort: find every `label + points + score%` in the slice (handles messy extraction).
 */
const parseGenericCategoryScoresGlobalFallback = (tableSlice) => {
  const row2Re =
    /([A-Za-z][A-Za-z0-9\s,/'&\-\.]*?)\s+(\d+)\s+(\d+(?:\.\d+)?)%/gi
  const seen = new Set()
  const scores = []
  let match = row2Re.exec(tableSlice)
  while (match !== null) {
    const category = normalizeWhitespace(match[1])
    const score = Number.parseFloat(match[3])
    const key = `${category}|${score}`
    if (Number.isFinite(score) && score >= 0 && score <= 100 &&
      isPlausibleCategoryLabel(category) && !seen.has(key)) {
      seen.add(key)
      scores.push({ category, score })
    }
    match = row2Re.exec(tableSlice)
  }
  return scores
}

const parseGenericCategoryScores = (majorLine) => {
  const topicsIdx = findTopicsToReviewIndex(majorLine)
  const tableSlice = topicsIdx === -1 ? majorLine : majorLine.slice(0, topicsIdx)

  const sequential = parseGenericCategoryScoresWithSlice(tableSlice)
  if (sequential.length) return sequential

  const globalFallback = parseGenericCategoryScoresGlobalFallback(tableSlice)
  if (globalFallback.length) {
    log('parseGenericCategoryScores: used global fallback', { count: globalFallback.length })
    return globalFallback
  }

  const loose = parseLabeledPointsPercentRows(tableSlice)
  if (loose.length) {
    log('parseGenericCategoryScores: used labeled points-% fallback', { count: loose.length })
    return loose
  }

  return []
}

const parseKnownNclexCategoryScores = (majorLine) => {
  const present = []
  for (const category of KNOWN_CATEGORIES) {
    const categoryPattern = escapeRegExp(category).replace(/\s+/g, '\\s+')
    const marker = new RegExp(`${categoryPattern}\\s+`, 'i')
    const match = majorLine.match(marker)
    if (match && match.index !== undefined) {
      present.push({ category, index: match.index })
    }
  }

  present.sort((a, b) => a.index - b.index)

  const scores = []
  for (let i = 0; i < present.length; i += 1) {
    const { category } = present[i]
    const nextCategory = present[i + 1]?.category ?? null
    const categoryPattern = escapeRegExp(category).replace(/\s+/g, '\\s+')
    const nextCategoryPattern = nextCategory
      ? escapeRegExp(nextCategory).replace(/\s+/g, '\\s+')
      : null

    const rowRegex = nextCategoryPattern
      ? new RegExp(`${categoryPattern}\\s+([\\s\\S]*?)(?=${nextCategoryPattern})`, 'i')
      : new RegExp(
          `${categoryPattern}\\s+([\\s\\S]*?)(?=\\bNOTE:\\b|Topics[\\s\\u00A0]+To[\\s\\u00A0]+Review|$)`,
          'i',
        )
    const rowMatch = majorLine.match(rowRegex)
    if (!rowMatch) continue

    // Table formats differ by assessment type; first percent in row is the
    // individual's category score in both variants we've seen.
    const percentMatch = rowMatch[1].match(/(\d+(?:\.\d+)?)%/)
    if (!percentMatch) continue

    const score = Number.parseFloat(percentMatch[1])
    if (Number.isFinite(score) && score >= 0 && score <= 100) {
      scores.push({ category, score })
    }
  }

  return scores
}

const parseCategoryScores = (fullText) => {
  const normalized = normalizePdfExtractedText(fullText)
  if (!normalized.length) {
    throw new Error(
      'No text was extracted from this PDF. Use a downloaded ATI report (not a scan) and try Safari with npm run dev.',
    )
  }

  const majorMatch = findMajorPerformanceAnchor(normalized)
  if (!majorMatch || majorMatch.index === undefined) {
    throw new Error('Could not find "Major Content Areas" section in this PDF.')
  }

  const trailingText = normalized.slice(majorMatch.index)
  // Some PDFs include a "Page X of Y" marker in the header area before the table,
  // so cutting at the *first* page marker can drop the entire table in Safari.
  // Prefer cutting after the Topics block; otherwise use a generous window.
  const topicsRelIdx = findTopicsToReviewIndex(trailingText)
  const pageMarkerSearchStart = topicsRelIdx === -1 ? 0 : topicsRelIdx
  const pageMarkerAfterTopics = trailingText
    .slice(pageMarkerSearchStart)
    .search(/\bPage\s+\d+\s+of\b/i)
  const endByPageMarker =
    pageMarkerAfterTopics === -1 ? -1 : pageMarkerSearchStart + pageMarkerAfterTopics

  const safeEnd = endByPageMarker !== -1 ? endByPageMarker : Math.min(trailingText.length, 12000)
  const majorBlock = trailingText.slice(0, safeEnd)
  const majorLine = normalizePdfExtractedText(majorBlock)

  log('parseCategoryScores', {
    majorLen: majorLine.length,
    topicsFound: findTopicsToReviewIndex(majorLine) !== -1,
  })

  const knownScores = parseKnownNclexCategoryScores(majorLine)
  if (knownScores.length) return knownScores

  const genericScores = parseGenericCategoryScores(majorLine)
  if (!genericScores.length) {
    const fromAnchor = normalized.slice(majorMatch.index)
    const topicsRel = findTopicsToReviewIndex(fromAnchor)
    const rescueSlice =
      topicsRel === -1 ? fromAnchor.slice(0, 4500) : fromAnchor.slice(0, topicsRel)
    const rescue = parseLabeledPointsPercentRows(rescueSlice)
    if (rescue.length) {
      log('parseCategoryScores: rescue parse from post-anchor window', { count: rescue.length })
      return rescue
    }
    logError('parseCategoryScores: no rows after sequential + global fallback', {
      majorLen: majorLine.length,
    })
    throw new Error(
      'Could not parse category scores. Open the browser console and expand the "[CP Worksheet] parseCategoryScores" log — if majorLen is 0, PDF text did not extract.',
    )
  }
  return genericScores
}

const determineLowestCategories = (fullText, count = 3) => {
  const scores = parseCategoryScores(fullText)
  return pickLowestCategoriesPreferringTopics(scores, fullText, count)
}

const mergeTopicBoundaries = (scoreCategories) => [
  ...new Set([
    ...scoreCategories,
    ...scoreCategories.flatMap((c) => categoryNameVariants(c)),
    ...topicBoundaryLabels(),
  ]),
]

/** Headed Topics To Review rows like `Clinical Judgment (12 items)`. */
const listTopicsHeadingLabels = (fullText) => {
  const topicsStart = findTopicsToReviewIndex(fullText)
  if (topicsStart === -1) return []

  const topicsTail = fullText.slice(topicsStart)
  let topicsBlock = normalizeWhitespace(topicsTail.slice(0, findTopicsBlockEnd(topicsTail)))
  // Drop the section title so it is not glued onto the first category heading.
  topicsBlock = topicsBlock.replace(/^Topics\s+To\s+Review\s*/i, '')
  const headingRe = /([A-Za-z][A-Za-z0-9/'&\-\s]+?)\s*\(\s*\d+\s*item[s]?\s*\)/gi
  const labels = []
  let match = headingRe.exec(topicsBlock)
  while (match !== null) {
    labels.push(normalizeWhitespace(match[1]))
    match = headingRe.exec(topicsBlock)
  }
  return labels
}

const categoryAppearsInTopicsHeadings = (category, topicsHeadings) => {
  const variants = categoryNameVariants(category).map((name) => name.toLowerCase())
  return topicsHeadings.some((heading) => variants.includes(heading.toLowerCase()))
}

/**
 * Prefer the weakest scores that also have a Topics To Review block.
 * Perfect-score major areas often have no Topics heading — never invent error copy for them.
 */
const pickLowestCategoriesPreferringTopics = (scores, fullText, count = 3) => {
  const sorted = [...scores].sort((a, b) => a.score - b.score)
  const topicsHeadings = listTopicsHeadingLabels(fullText)
  if (!topicsHeadings.length) return sorted.slice(0, count)

  const withTopics = sorted.filter((entry) =>
    categoryAppearsInTopicsHeadings(entry.category, topicsHeadings),
  )
  const withoutTopics = sorted.filter(
    (entry) => !categoryAppearsInTopicsHeadings(entry.category, topicsHeadings),
  )

  const picked = []
  for (const entry of withTopics) {
    if (picked.length >= count) break
    picked.push(entry)
  }
  for (const entry of withoutTopics) {
    if (picked.length >= count) break
    picked.push(entry)
  }
  return picked
}

/** Slice the Topics To Review block for one major category (shared by strict + soft extractors). */
const sliceNormalizedTopicsForCategory = (fullText, category, boundaryCategories = KNOWN_CATEGORIES) => {
  const topicsStart = findTopicsToReviewIndex(fullText)
  if (topicsStart === -1) return { kind: 'error', code: 'no-topics' }

  const topicsTail = fullText.slice(topicsStart)
  const topicsBlock = topicsTail.slice(0, findTopicsBlockEnd(topicsTail))

  const normalizedTopics = normalizeWhitespace(topicsBlock)
  const categoryVariants = categoryNameVariants(category)
  let startMatch = null
  for (const variant of categoryVariants) {
    const escapedCategory = escapeRegExp(variant).replace(/\s+/g, '\\s+')
    const startRegex = new RegExp(`${escapedCategory}\\s*\\(\\d+\\s+item[s]?\\)`, 'i')
    const attempt = normalizedTopics.match(startRegex)
    if (attempt && attempt.index !== undefined) {
      startMatch = attempt
      break
    }
  }

  if (!startMatch || startMatch.index === undefined) {
    return { kind: 'error', code: 'no-category', normalizedTopics }
  }

  const startIndex = startMatch.index + startMatch[0].length
  let endIndex = normalizedTopics.length

  const boundaries = [
    ...new Set(boundaryCategories.flatMap((c) => (c ? categoryNameVariants(c) : []))),
  ].filter((c) => !categoryVariants.some((v) => v.toLowerCase() === c.toLowerCase()))
  const sortedBoundaries = [...boundaries].sort((a, b) => b.length - a.length)

  for (const nextCategory of sortedBoundaries) {
    const escapedNext = escapeRegExp(nextCategory).replace(/\s+/g, '\\s+')
    const nextRegex = new RegExp(`${escapedNext}\\s*\\(\\d+\\s+item[s]?\\)`, 'i')
    const nextMatch = normalizedTopics.slice(startIndex).match(nextRegex)
    if (nextMatch && nextMatch.index !== undefined) {
      endIndex = Math.min(endIndex, startIndex + nextMatch.index)
    }
  }

  return {
    kind: 'ok',
    section: normalizedTopics.slice(startIndex, endIndex),
  }
}

/**
 * Nurse’s Touch / communications reports often omit “(Active Learning Template …)” lines.
 * Fill Sub Concept + Content from the major-category block when the strict parser throws.
 */
const extractFromMajorCategorySoft = (fullText, category, boundaryCategories = KNOWN_CATEGORIES) => {
  const sliced = sliceNormalizedTopicsForCategory(fullText, category, boundaryCategories)
  if (sliced.kind === 'error') {
    // Never put diagnostic copy into the worksheet Content field.
    return {
      subConcept: category,
      content: '',
    }
  }

  const section = sliced.section.trim()
  if (!section) {
    return {
      subConcept: category,
      content: '',
    }
  }

  let subConcept = category
  let rawContent = ''

  const innerItem = section.match(/([A-Za-z][A-Za-z0-9/'&\-\s]*?)\s+\(\d+\s+item[s]?\)/i)
  const altMatches = [...section.matchAll(/([^()]+?)\s+\(Active Learning Template/gi)]

  if (altMatches.length) {
    if (innerItem) subConcept = normalizeWhitespace(innerItem[1])
    rawContent = normalizeWhitespace(altMatches[0][1])
  } else if (innerItem) {
    const afterInner = section.slice(innerItem.index + innerItem[0].length).trim()
    const colonIdx = afterInner.indexOf(':')
    if (colonIdx !== -1) {
      const lineTitle = normalizeWhitespace(afterInner.slice(0, colonIdx))
      subConcept =
        lineTitle.length && lineTitle.length <= 100 ? lineTitle : normalizeWhitespace(innerItem[1])
      rawContent = normalizeWhitespace(afterInner.slice(colonIdx + 1))
    } else {
      subConcept = normalizeWhitespace(innerItem[1])
      rawContent = afterInner
    }
  } else {
    const colonIdx = section.indexOf(':')
    if (colonIdx === -1) {
      subConcept = category
      rawContent = normalizeWhitespace(section).slice(0, 600)
    } else {
      subConcept =
        normalizeWhitespace(section.slice(0, colonIdx).replace(/^[^A-Za-z0-9]+/, '')) || category
      rawContent = normalizeWhitespace(section.slice(colonIdx + 1))
    }
  }

  rawContent = clipTopicContent(
    rawContent.replace(/\s*\(Active Learning Template[\s\S]*$/i, '').replace(/\bALT\s*#?\d*\b/gi, ''),
    subConcept,
  )

  return {
    subConcept,
    content: finalizeTopicContent(subConcept, rawContent),
  }
}

const extractTopicMappingBestEffort = (fullText, category, boundaryCategories = KNOWN_CATEGORIES) => {
  try {
    return extractTopicMapping(fullText, category, boundaryCategories)
  } catch {
    log('extractTopicMapping: soft fallback')
    return extractFromMajorCategorySoft(fullText, category, boundaryCategories)
  }
}

/**
 * Emergency fallback for reports where score-table parsing fails.
 * Builds P1/P2/P3 directly from "Topics To Review" headings and first colon line.
 */
const parseTopicsOnlyFallback = (fullText) => {
  const normalized = normalizePdfExtractedText(fullText)
  const topicsStart = findTopicsToReviewIndex(normalized)

  let topicsBlock = normalized
  if (topicsStart !== -1) {
    const tail = normalized.slice(topicsStart)
    topicsBlock = normalizeWhitespace(tail.slice(0, findTopicsBlockEnd(tail))).replace(
      /^Topics\s+To\s+Review\s*/i,
      '',
    )
  } else {
    // Extreme extraction fallback: keep a large normalized window and look for heading rows globally.
    topicsBlock = normalizeWhitespace(normalized.slice(0, 18000))
  }

  // Accept both "(1 item)" and tightly merged "(1item)" variants.
  const headingRe = /([A-Za-z][A-Za-z0-9/'&\-\s]+?)\s*\(\s*\d+\s*item[s]?\s*\)/gi
  const headings = []
  let match = headingRe.exec(topicsBlock)
  while (match !== null) {
    const category = normalizeWhitespace(match[1])
    headings.push({
      category,
      start: match.index + match[0].length,
      index: headings.length,
    })
    match = headingRe.exec(topicsBlock)
  }

  const rows = headings.map((entry, i) => {
    const nextStart = headings[i + 1]?.start ?? topicsBlock.length
    const section = normalizeWhitespace(topicsBlock.slice(entry.start, nextStart))
    const colonPos = section.indexOf(':')
    const mapped = colonPos === -1
      ? { subConcept: entry.category, content: clipTopicContent(section, entry.category) }
      : {
          subConcept: normalizeWhitespace(section.slice(0, colonPos)) || entry.category,
          content: clipTopicContent(section.slice(colonPos + 1), normalizeWhitespace(section.slice(0, colonPos))),
        }

    return {
      category: entry.category,
      score: entry.index, // synthetic rank score so existing sorting/picker flow still works
      mapping: {
        subConcept: mapped.subConcept || entry.category,
        content: finalizeTopicContent(mapped.subConcept || entry.category, mapped.content),
      },
    }
  })

  // If we captured no heading rows, try direct colon-line harvesting from Topics text.
  if (!rows.length && topicsStart !== -1) {
    const lineLike = [...topicsBlock.matchAll(/([A-Za-z][A-Za-z0-9/'&\-\s]{3,120}):\s+([^:]{6,300})/gi)]
      .slice(0, worksheetConfigs.length)
      .map((m, index) => {
        const category = normalizeWhitespace(m[1])
        const content = normalizeWhitespace(m[2])
        return {
          category,
          score: index,
          mapping: {
            subConcept: category,
            content: content || '',
          },
        }
      })
    return lineLike
  }

  return rows
}

const extractTopicMapping = (fullText, category, boundaryCategories = KNOWN_CATEGORIES) => {
  const sliced = sliceNormalizedTopicsForCategory(fullText, category, boundaryCategories)
  if (sliced.kind === 'error') {
    if (sliced.code === 'no-topics') throw new Error('Could not find "Topics To Review" section.')
    throw new Error(`Could not find "${category}" inside Topics To Review.`)
  }

  const { section } = sliced
  const subConceptMatch = section.match(/([A-Za-z][A-Za-z/'&\-\s]+?)\s+\(\d+\s+item[s]?\)/)

  let subConcept = ''
  let rawContent = ''

  const mappedFromTemplate = mapActiveLearningSection(section, clipTopicContent)
  if (subConceptMatch) {
    if (!mappedFromTemplate) {
      throw new Error(`Could not extract sub concept/content for "${category}".`)
    }
    return mappedFromTemplate
  } else {
    const colonIdx = section.indexOf(':')
    if (colonIdx === -1) {
      throw new Error(`Could not extract sub concept/content for "${category}".`)
    }

    subConcept =
      normalizeWhitespace(section.slice(0, colonIdx).replace(/^[^A-Za-z]+/, '')) || category

    let afterColon = section.slice(colonIdx + 1).trim()
    const repeatLabel = new RegExp(`\\s${escapeRegExp(subConcept)}\\s*:`, 'i')
    const dupIdx = afterColon.search(repeatLabel)
    if (dupIdx > 0) {
      afterColon = afterColon.slice(0, dupIdx).trim()
    }

    rawContent = clipTopicContent(
      afterColon.replace(/\s*\(Active Learning Template[\s\S]*$/i, '').trim(),
      subConcept,
    )
  }

  return {
    subConcept,
    content: finalizeTopicContent(subConcept, rawContent),
  }
}

const wrapTextByWidth = (text, font, size, maxWidth) => {
  if (!text) return []

  const lines = []
  const paragraphs = text.replaceAll('\r\n', '\n').split('\n')

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('')
      continue
    }

    const words = paragraph.trim().split(/\s+/)
    let current = words[0]

    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${current} ${words[i]}`
      const width = font.widthOfTextAtSize(candidate, size)

      if (width <= maxWidth) {
        current = candidate
      } else {
        lines.push(current)
        current = words[i]
      }
    }

    lines.push(current)
  }

  return lines
}

/**
 * Helvetica (WinAnsi) can't draw Unicode ligatures like ﬂ/ﬁ from ATI PDF text.
 * Normalize to plain ASCII-safe Latin so PDF generation never crashes.
 */
const sanitizePdfText = (text) => {
  let value = String(text ?? '')
    .normalize('NFKC')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2044/g, '/')

  // Drop anything still outside Latin-1 / common WinAnsi-safe range.
  value = value.replace(/[^\t\n\r\x20-\x7E\xA0-\xFF]/g, '')
  return value
}

const drawWrappedTextBlock = ({
  page,
  text,
  font,
  rgb,
  size,
  x,
  topY,
  maxWidth,
  maxHeight,
  lineHeight,
}) => {
  const lines = wrapTextByWidth(sanitizePdfText(text), font, size, maxWidth)
  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight))

  for (let i = 0; i < Math.min(lines.length, maxLines); i += 1) {
    page.drawText(lines[i], {
      x,
      y: topY - i * lineHeight,
      size,
      font,
      color: rgb(0, 0, 0),
    })
  }
}

const drawDebugOutline = ({ page, rgb, x, y, width, height, label }) => {
  page.drawRectangle({
    x,
    y,
    width,
    height,
    borderColor: rgb(0.9, 0.15, 0.15),
    borderWidth: 1,
  })

  if (label) {
    page.drawText(label, {
      x: x + 4,
      y: y + height - 10,
      size: 8,
      color: rgb(0.9, 0.15, 0.15),
    })
  }
}

const getFieldId = (worksheetId, fieldName) => `${worksheetId}-${fieldName}`

const renderWorksheetCards = () => {
  const cardsEl = document.querySelector('#worksheetCards')
  cardsEl.innerHTML = worksheetConfigs
    .map(
      ({ id, title }) => `
      <article class="worksheet-card">
        <div>
          <p class="section-kicker">${id.toUpperCase()}</p>
          <h2>${title}</h2>
        </div>
        <p class="filename-line"><span id="${id}-filename"></span></p>

        <label>
          Client Care Need Category
          <input id="${getFieldId(id, 'clientCareNeedCategory')}" type="text" maxlength="140" />
        </label>

        <label>
          Sub Concept
          <textarea id="${getFieldId(id, 'subConcept')}" rows="2" maxlength="220"></textarea>
        </label>

        <label>
          Content
          <textarea id="${getFieldId(id, 'content')}" rows="4" maxlength="1200"></textarea>
        </label>

        <label>
          Critical Point 1
          <textarea id="${getFieldId(id, 'criticalPoint1')}" rows="3" maxlength="600"></textarea>
        </label>

        <label>
          Critical Point 2
          <textarea id="${getFieldId(id, 'criticalPoint2')}" rows="3" maxlength="600"></textarea>
        </label>

        <label>
          Critical Point 3
          <textarea id="${getFieldId(id, 'criticalPoint3')}" rows="3" maxlength="600"></textarea>
        </label>

        <div class="worksheet-actions">
          <button class="generate-one download-button" data-worksheet-id="${id}" type="button">
            <span class="download-label">Download page ${id.slice(1)}</span>
            <span class="download-kind">PDF</span>
          </button>
        </div>
      </article>
    `,
    )
    .join('')
}

const getWorksheetValues = (worksheetId) => ({
  clientCareNeedCategory: document.querySelector(`#${getFieldId(worksheetId, 'clientCareNeedCategory')}`).value.trim(),
  subConcept: document.querySelector(`#${getFieldId(worksheetId, 'subConcept')}`).value.trim(),
  content: document.querySelector(`#${getFieldId(worksheetId, 'content')}`).value.trim(),
  criticalPoint1: document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint1')}`).value.trim(),
  criticalPoint2: document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint2')}`).value.trim(),
  criticalPoint3: document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint3')}`).value.trim(),
})

const setWorksheetValues = (worksheetId, values) => {
  document.querySelector(`#${getFieldId(worksheetId, 'clientCareNeedCategory')}`).value =
    values.clientCareNeedCategory || ''
  document.querySelector(`#${getFieldId(worksheetId, 'subConcept')}`).value = values.subConcept || ''
  document.querySelector(`#${getFieldId(worksheetId, 'content')}`).value = values.content || ''
  document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint1')}`).value = values.criticalPoint1 || ''
  document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint2')}`).value = values.criticalPoint2 || ''
  document.querySelector(`#${getFieldId(worksheetId, 'criticalPoint3')}`).value = values.criticalPoint3 || ''
}

const buildOutputFilename = (suffix = '') => {
  const safeExamName = slugifyFilenamePart(extractedExamName)
  const baseName = safeExamName
    ? `3-critical-points-filled-${safeExamName}`
    : '3-critical-points-filled'

  return suffix ? `${baseName}-${suffix}.pdf` : `${baseName}.pdf`
}

const buildCombinedOutputFilename = () => {
  const safeExamName = slugifyFilenamePart(extractedExamName)
  const baseName = safeExamName
    ? `3-critical-points-filled-${safeExamName}`
    : '3-critical-points-filled'

  return `${baseName}-p1-p2-p3-combined.pdf`
}

/**
 * Browsers may overwrite same-named downloads (esp. Safari). We add (2), (3), …
 * ourselves so each save keeps the previous file.
 */
const allocateUniqueDownloadFilename = (filename) => {
  const match = filename.match(/^(.*?)(\.[^.]+)?$/)
  const stem = match?.[1] || filename
  const ext = match?.[2] || ''
  const storageKey = `cpws:download-count:${stem}`

  let count = 0
  try {
    count = Number.parseInt(localStorage.getItem(storageKey) || '0', 10)
    if (!Number.isFinite(count) || count < 0) count = 0
  } catch {
    count = 0
  }

  count += 1
  try {
    localStorage.setItem(storageKey, String(count))
  } catch {
    // Private mode / blocked storage — still return a unique-enough name.
    return count === 1 ? `${stem}${ext}` : `${stem} (${count})${ext}`
  }

  return count === 1 ? `${stem}${ext}` : `${stem} (${count})${ext}`
}

const updateWorksheetFilenamePreviews = () => {
  for (const worksheet of worksheetConfigs) {
    const filenameEl = document.querySelector(`#${worksheet.id}-filename`)
    filenameEl.textContent = buildOutputFilename(worksheet.id)
  }
}

const uniqueCategoryScores = (entries) => {
  const seen = new Set()
  const unique = []

  for (const entry of entries) {
    if (
      !entry ||
      typeof entry.category !== 'string' ||
      !Number.isFinite(entry.score) ||
      entry.score < 0 ||
      entry.score > 100
    ) {
      continue
    }

    const category = normalizeWhitespace(entry.category)
    const key = categoryNameVariants(category)
      .map((name) => name.toLowerCase())
      .sort()
      .join('|')
    if (!category || seen.has(key)) continue
    seen.add(key)
    unique.push({ category, score: entry.score })
  }

  return unique
}

const extractAndPopulateWorksheets = async (file) => {
  const rawText = await extractTextFromPdf(file)
  const fullText = normalizePdfExtractedText(rawText)
  extractedExamName = extractExamName(fullText)

  let scores = []
  let fallbackTopicRows = []
  try {
    scores = uniqueCategoryScores(parseCategoryScores(fullText))
    if (scores.length < worksheetConfigs.length) {
      throw new Error('Fewer than three distinct category scores were found.')
    }
  } catch (error) {
    fallbackTopicRows = parseTopicsOnlyFallback(fullText)
    const fallbackScores = uniqueCategoryScores(
      fallbackTopicRows.map(({ category, score }) => ({ category, score })),
    )
    if (fallbackScores.length < worksheetConfigs.length) {
      throw new Error(
        `Could not identify three distinct report categories. ${formatError(error)}`,
      )
    }
    log('extractAndPopulateWorksheets: using topics-only fallback', {
      count: fallbackScores.length,
    })
    scores = fallbackScores
  }

  const boundaries = mergeTopicBoundaries(scores.map((entry) => entry.category))
  const lowestThree = pickLowestCategoriesPreferringTopics(
    scores,
    fullText,
    worksheetConfigs.length,
  )

  for (let i = 0; i < worksheetConfigs.length; i += 1) {
    const worksheet = worksheetConfigs[i]
    const scoredCategory = lowestThree[i]

    if (!scoredCategory) {
      setWorksheetValues(worksheet.id, worksheet.defaults)
      continue
    }

    const fallbackRow = fallbackTopicRows.find((row) => row.category === scoredCategory.category)
    const mapping =
      fallbackRow?.mapping ??
      extractTopicMappingBestEffort(fullText, scoredCategory.category, boundaries)
    setWorksheetValues(worksheet.id, {
      clientCareNeedCategory: sanitizePdfText(scoredCategory.category),
      subConcept: sanitizePdfText(mapping.subConcept),
      content: sanitizePdfText(mapping.content),
      criticalPoint1: '',
      criticalPoint2: '',
      criticalPoint3: '',
    })
  }

  updateWorksheetFilenamePreviews()

  const usingSyntheticScores = fallbackTopicRows.length > 0
  const filledSummary = usingSyntheticScores
    ? lowestThree.map((entry, index) => `P${index + 1}: ${entry.category}`).join('\n')
    : lowestThree
        .map((entry, index) => `P${index + 1}: ${entry.category} (${entry.score.toFixed(1)}%)`)
        .join('\n')

  return filledSummary
}

const createFilledPdfBytes = async ({
  clientCareNeedCategory,
  subConcept,
  content,
  criticalPoint1,
  criticalPoint2,
  criticalPoint3,
}) => {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  // Relative path works for Vite web preview and Electron packaged builds.
  const templateUrl = new URL('template.pdf', document.baseURI).toString()
  log('Loading template', templateUrl)
  const templateResponse = await fetch(templateUrl)
  if (!templateResponse.ok) {
    logError('template fetch failed', templateResponse.status, templateResponse.statusText)
    throw new Error(
      `Template PDF could not be loaded (${templateResponse.status}). Restart the app or use “npm run dev” in the browser.`,
    )
  }

  const templateBuffer = await templateResponse.arrayBuffer()
  const pdfBytes = new Uint8Array(templateBuffer)
  const pdfDoc = await PDFDocument.load(pdfBytes)
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const page = pdfDoc.getPage(0)

  drawWrappedTextBlock({
    page,
    text: clientCareNeedCategory,
    font,
    rgb,
    size: 12,
    x: CATEGORY_TEXT_X,
    topY: 595,
    maxWidth: CATEGORY_TEXT_MAX_WIDTH,
    maxHeight: 36,
    lineHeight: 14,
  })

  drawWrappedTextBlock({
    page,
    text: subConcept,
    font,
    rgb,
    size: 12,
    x: SUBCONCEPT_TEXT_X,
    topY: 537,
    maxWidth: SUBCONCEPT_TEXT_MAX_WIDTH,
    maxHeight: 36,
    lineHeight: 14,
  })

  drawWrappedTextBlock({
    page,
    text: content,
    font,
    rgb,
    size: 11,
    x: CONTENT_TEXT_X,
    topY: 475,
    maxWidth: CONTENT_TEXT_MAX_WIDTH,
    maxHeight: 66,
    lineHeight: 13,
  })

  const criticalPoints = [criticalPoint1, criticalPoint2, criticalPoint3]
  for (let i = 0; i < CRITICAL_POINT_ROWS.length; i += 1) {
    const row = CRITICAL_POINT_ROWS[i]
    const textTopY = row.bulletBaselineY

    if (SHOW_CRITICAL_POINT_DEBUG_BOXES) {
      drawDebugOutline({
        page,
        rgb,
        x: CRITICAL_POINT_TEXT_X - 2,
        y: row.boxBottomY,
        width: CRITICAL_POINT_TEXT_MAX_WIDTH + 4,
        height: textTopY - row.boxBottomY + CRITICAL_POINT_FONT_SIZE,
      })
    }

    drawWrappedTextBlock({
      page,
      text: criticalPoints[i] || '',
      font,
      rgb,
      size: CRITICAL_POINT_FONT_SIZE,
      x: CRITICAL_POINT_TEXT_X,
      topY: textTopY,
      maxWidth: CRITICAL_POINT_TEXT_MAX_WIDTH,
      maxHeight: CRITICAL_POINT_TEXT_MAX_HEIGHT,
      lineHeight: CRITICAL_POINT_LINE_HEIGHT,
    })
  }

  return pdfDoc.save()
}

const triggerPdfDownload = (bytes, filename) => {
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = allocateUniqueDownloadFilename(filename)
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const downloadFilledPdf = async (
  { clientCareNeedCategory, subConcept, content, criticalPoint1, criticalPoint2, criticalPoint3 },
  suffix = '',
) => {
  const filledPdfBytes = await createFilledPdfBytes({
    clientCareNeedCategory,
    subConcept,
    content,
    criticalPoint1,
    criticalPoint2,
    criticalPoint3,
  })
  triggerPdfDownload(filledPdfBytes, buildOutputFilename(suffix))
}

const downloadCombinedPdf = async () => {
  const { PDFDocument } = await import('pdf-lib')
  const combinedPdf = await PDFDocument.create()

  for (const worksheet of worksheetConfigs) {
    const values = getWorksheetValues(worksheet.id)
    const filledPdfBytes = await createFilledPdfBytes(values)
    const filledPdfDoc = await PDFDocument.load(filledPdfBytes)
    const [filledPage] = await combinedPdf.copyPages(filledPdfDoc, [0])
    combinedPdf.addPage(filledPage)
  }

  const combinedPdfBytes = await combinedPdf.save()
  triggerPdfDownload(combinedPdfBytes, buildCombinedOutputFilename())
}

renderWorksheetCards()

for (const worksheet of worksheetConfigs) {
  setWorksheetValues(worksheet.id, worksheet.defaults)
}

updateWorksheetFilenamePreviews()
setWorksheetEditorVisibility(false)

const runAutofillFromFile = async (file) => {
  if (!isPdfFile(file)) {
    throw new Error('Please choose a PDF report file.')
  }
  if (file.size > MAX_REPORT_SIZE_BYTES) {
    throw new Error('That PDF is too large. Choose a report under 25 MB.')
  }
  setStatus('Reading headers from report...')
  const filledSummary = await extractAndPopulateWorksheets(file)
  setWorksheetEditorVisibility(true)
  setStatus(`Headers filled for:\n${filledSummary}`)
}

extractButtonEl.addEventListener('click', async () => {
  try {
    const file = sourceReportEl.files?.[0]
    if (!file) {
      track('fill-headers-no-file')
      setStatus('Choose an ATI report PDF first.', true)
      return
    }

    await runAutofillFromFile(file)
    track('fill-headers-success')
  } catch (error) {
    logError('Header extraction failed', error instanceof Error ? error.name : 'Unknown error')
    track('fill-headers-error')
    setWorksheetEditorVisibility(false)
    setStatus(`Could not read that report PDF: ${formatError(error)}`, true)
  }
})

const downloadBlobFile = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

loadSampleReportEl.addEventListener('click', async () => {
  try {
    loadSampleReportEl.disabled = true
    loadSampleReportEl.classList.remove('tryout-cta-bounce')
    setStatus('Downloading practice ATI report…')
    const sampleUrl = new URL('sample-ati-report.pdf', document.baseURI).toString()
    const response = await fetch(sampleUrl)
    if (!response.ok) {
      throw new Error(`Could not fetch practice sample (${response.status}).`)
    }

    const blob = await response.blob()
    downloadBlobFile(blob, 'practice-sample-ati-report.pdf')
    track('sample-downloaded')
    setStatus('Practice report downloaded. Choose that file below, then tap Fill headers from report.')
    document.querySelector('.tool-start')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch (error) {
    console.error(error)
    setStatus(`Could not download the practice sample: ${formatError(error)}`, true)
  } finally {
    loadSampleReportEl.disabled = false
  }
})

sourceReportEl.addEventListener('change', () => {
  const file = sourceReportEl.files?.[0]
  if (!file) {
    setWorksheetEditorVisibility(false)
    setStatus('')
    return
  }

  if (!isPdfFile(file)) {
    setWorksheetEditorVisibility(false)
    setStatus('Please choose a PDF report file.', true)
    return
  }
  if (file.size > MAX_REPORT_SIZE_BYTES) {
    setWorksheetEditorVisibility(false)
    setStatus('That PDF is too large. Choose a report under 25 MB.', true)
    return
  }

  track('report-selected-picker')
  setStatus(`Selected ${file.name}. Tap Fill headers from report when you’re ready.`)
})

const isPdfFile = (file) => {
  if (!file) return false
  const type = String(file.type || '').toLowerCase()
  const name = String(file.name || '').toLowerCase()
  return type === 'application/pdf' || name.endsWith('.pdf')
}

const assignReportFile = (file) => {
  if (!isPdfFile(file)) {
    setWorksheetEditorVisibility(false)
    setStatus('Please drop a PDF report file.', true)
    return
  }
  if (!Number.isFinite(file.size) || file.size === 0) {
    setWorksheetEditorVisibility(false)
    setStatus('The selected PDF is empty or could not be read.', true)
    return
  }
  if (file.size > MAX_REPORT_SIZE_BYTES) {
    setWorksheetEditorVisibility(false)
    setStatus('That PDF is too large. Choose a report under 25 MB.', true)
    return
  }

  const transfer = new DataTransfer()
  transfer.items.add(file)
  sourceReportEl.files = transfer.files
  track('report-selected-drop')
  setStatus(`Selected ${file.name}. Tap Fill headers from report when you’re ready.`)
}

;['dragenter', 'dragover'].forEach((eventName) => {
  sourceReportDropzoneEl.addEventListener(eventName, (event) => {
    event.preventDefault()
    event.stopPropagation()
    sourceReportDropzoneEl.classList.add('is-dragover')
  })
})

sourceReportDropzoneEl.addEventListener('dragleave', (event) => {
  event.preventDefault()
  event.stopPropagation()
  if (!sourceReportDropzoneEl.contains(event.relatedTarget)) {
    sourceReportDropzoneEl.classList.remove('is-dragover')
  }
})

sourceReportDropzoneEl.addEventListener('drop', (event) => {
  event.preventDefault()
  event.stopPropagation()
  sourceReportDropzoneEl.classList.remove('is-dragover')
  const file = event.dataTransfer?.files?.[0]
  if (!file) {
    setStatus('No file found in that drop. Try again.', true)
    return
  }
  assignReportFile(file)
})

// Keep page from navigating if a PDF is dropped outside the box.
;['dragover', 'drop'].forEach((eventName) => {
  window.addEventListener(eventName, (event) => {
    if (event.dataTransfer?.types?.includes('Files')) {
      event.preventDefault()
    }
  })
})

document.querySelector('#generateCombined').addEventListener('click', async () => {
  try {
    setStatus('Preparing combined PDF for P1, P2, and P3...')
    await downloadCombinedPdf()
    track('download-combined')
    setStatus('Combined worksheet PDF ready (3 pages).')
  } catch (error) {
    console.error(error)
    track('download-combined-error')
    setStatus(`Could not download combined PDF: ${formatError(error)}`, true)
  }
})

for (const button of document.querySelectorAll('.generate-one')) {
  button.addEventListener('click', async () => {
    const worksheetId = button.dataset.worksheetId
    if (!worksheetId) return

    try {
      setStatus(`Preparing ${worksheetId.toUpperCase()} PDF...`)
      const values = getWorksheetValues(worksheetId)
      await downloadFilledPdf(values, worksheetId)
      track(`download-${worksheetId}`)
      setStatus(`${worksheetId.toUpperCase()} PDF ready.`)
    } catch (error) {
      console.error(error)
      track('download-single-error')
      setStatus(`Could not download ${worksheetId} PDF: ${formatError(error)}`, true)
    }
  })
}

document.querySelector('a[href="./exemplar-3-critical-points.pdf"]')?.addEventListener('click', () => {
  track('reference-downloaded')
})

mountFeedbackForm()

document.querySelector('details.guide')?.addEventListener('toggle', (event) => {
  if (event.currentTarget.open) track('guide-opened')
})

initAnalytics()
