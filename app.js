import { pencils, colors } from './pencils.js'
import { pad } from './pad.js'
import { recognize } from './recognize.js'
import { titles, artURL } from './art.js'
import { childMode } from './child-mode.js'

const $ = (sel) => document.querySelector(sel)
const dialog = $('dialog')
const canvas = $('#canvas')
const status = $('#toast')
const result = $('#result')
const sound = $('#audio')
const eraser = $('#eraser')
const sizes = $('.sizes')
const sizeButton = $('#size')
const magic = $('#magic')
const fx = $('#magic-fx')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let busy = false
let timeout

function toast(text, ms = 2000) {
  clearTimeout(timeout)
  status.textContent = text
  status.hidden = false
  timeout = setTimeout(() => {
    status.hidden = true
  }, ms)
}
function modal(title, html, wide = false) {
  if (dialog.open) dialog.close()
  status.hidden = true
  $('#modal-heading').textContent = title
  dialog.classList.toggle('album', wide)
  const body = $('#modal-body')
  body.innerHTML = html
  dialog.showModal()
  return body
}
$('#close').onclick = () => dialog.close()
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return
  const r = dialog.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
})
document.oncontextmenu = (e) => {
  if (!e.target.matches('input')) e.preventDefault()
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('kalyaki.' + key)) ?? fallback
  } catch {
    return fallback
  }
}
let storageWarning = false
function save(key, value) {
  try {
    localStorage.setItem('kalyaki.' + key, JSON.stringify(value))
  } catch {
    if (!storageWarning) toast('Не удалось сохранить рисунок. Проверьте свободное место на устройстве.', 4900)
    storageWarning = true
  }
}
const draft = read('work', {})
let current = draft.scene || null
const pictures = read('pictures', [])
// A drawing has one stable result. Returning from the picture or reloading
// the tab doesn't create alternatives or duplicate saved pictures.
function newSheet() {
  return Math.floor(Math.random() * 4294967296)
}
let sheet = draft.sheet ?? newSheet()
function drawingId() {
  const data = JSON.stringify(drawing.strokes)
  let n = sheet
  for (let i = 0; i < data.length; i++) n = Math.imul(n ^ data.charCodeAt(i), 16777619) >>> 0
  return { id: sheet.toString(36) + '-' + n.toString(36), seed: n }
}
let last = draft.last || current
let colorIndex = read('color', 4),
  thickness = read('width', 1),
  erase = false
const widths = [6, 14, 27, 46]
let enabled = read('sound', true),
  audio
sound.setAttribute('aria-pressed', String(enabled))

// Short bubble and sparkle sound effects, only in response to a gesture.
function pop(sparkle = false) {
  if (!enabled) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    const t = audio.currentTime
    const n = sparkle ? 14 : 1
    for (let i = 0; i < n; i++) {
      const osc = audio.createOscillator(),
        gain = audio.createGain()
      const start = t + i * 0.069,
        duration = sparkle ? 0.28 : 0.12
      const f = sparkle ? 540 + i * 100 + Math.random() * 350 : 410
      osc.frequency.setValueAtTime(f, start)
      osc.frequency.exponentialRampToValueAtTime(f * (sparkle ? 1.06 : 1.75), start + duration)
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(sparkle ? 0.026 : 0.06, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      osc.connect(gain).connect(audio.destination)
      osc.start(start)
      osc.stop(start + duration)
    }
  } catch {}
}
sound.onclick = () => {
  enabled = !enabled
  sound.setAttribute('aria-pressed', String(enabled))
  if (!enabled) audio?.suspend().catch(() => {})
  else pop()
  save('sound', enabled)
}
function chooseColor(i) {
  erase = false
  colorIndex = i
  eraser.setAttribute('aria-pressed', 'false')
  document.querySelectorAll('.pencil').forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)))
  save('color', i)
}
function hideSizes() {
  sizes.hidden = true
  sizeButton.setAttribute('aria-expanded', 'false')
}
function chooseWidth(i) {
  thickness = i
  sizes.querySelectorAll('button').forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)))
  sizeButton.style.setProperty('--dot', sizes.children[i].style.getPropertyValue('--dot'))
  hideSizes()
  save('width', i)
}
$('#pencils').innerHTML = pencils()
document.querySelectorAll('.pencil').forEach(
  (el, i) =>
    (el.onclick = () => {
      if (!busy) {
        chooseColor(i)
        pop()
      }
    }),
)
chooseColor(colorIndex)
eraser.onclick = () => {
  if (locked() || busy) return
  if (erase) chooseColor(colorIndex)
  else {
    erase = true
    eraser.setAttribute('aria-pressed', 'true')
    $('.pencil[aria-pressed=true]')?.setAttribute('aria-pressed', 'false')
  }
  pop()
}
sizes.innerHTML = ['Тонкая', 'Средняя', 'Толстая', 'Очень толстая']
  .map(
    (name, i) => `<button style="--dot:${[19, 36, 53, 74][i]}%" aria-label="${name}"><span></span></button>`,
  )
  .join('')
sizes.querySelectorAll('button').forEach(
  (el, i) =>
    (el.onclick = () => {
      chooseWidth(i)
      pop()
    }),
)
chooseWidth(thickness)
sizeButton.onclick = () => {
  sizes.hidden = !sizes.hidden
  sizeButton.setAttribute('aria-expanded', String(!sizes.hidden))
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest('.tool-group')) hideSizes()
  },
  true,
)

const drawing = pad(canvas, draft.strokes || [], {
  enabled: () => !busy && !current && !dialog.open,
  tool: () => ({ ink: erase ? -1 : colorIndex, width: widths[thickness] * (erase ? 2.45 : 1) }),
  start() {
    $('#placeholder').hidden = true
    status.hidden = true
  },
  change(ink, undo, redo) {
    $('#placeholder').hidden = !!ink
    $('#undo').disabled = !undo
    $('#redo').disabled = !redo
    $('#clear').disabled = !ink
    persist()
  },
})
function persist() {
  save('work', { strokes: drawing.strokes, scene: current, sheet, last })
}
const locked = childMode({
  button: $('#lock'),
  dialog,
  modal,
  toast,
  initial: read('locked', false),
  store: (value) => save('locked', value),
  prepare: () => {
    drawing.stop()
    chooseColor(colorIndex)
  },
})
window.addEventListener('pagehide', () => {
  drawing.stop()
  persist()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    drawing.stop()
    persist()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideSizes()
  if (dialog.open || busy || locked() || current || drawing.busy) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    if (e.shiftKey) drawing.redo()
    else drawing.undo()
  }
})
for (const method of ['undo', 'redo']) {
  $('#' + method).onclick = () => {
    if (!drawing.busy && !busy && !locked()) drawing[method]()
  }
}
$('#clear').onclick = () => {
  if (locked() || drawing.busy || busy) return
  const body = modal(
    'Очистить лист?',
    `<div class="actions"><button class="secondary">Отмена</button><button class="primary">Очистить</button></div>`,
  )
  body.querySelector('.secondary').onclick = () => dialog.close()
  body.querySelector('.primary').onclick = () => {
    if (!locked()) {
      sheet = newSheet()
      last = null
      drawing.clear()
      chooseColor(colorIndex)
    }
    dialog.close()
  }
}
function drawScene() {
  if (!current) return
  const ratio = result.clientWidth / Math.max(1, result.clientHeight)
  const img = new Image()
  img.alt = titles[current.name]
  img.src = artURL(current, ratio)
  img.draggable = false
  result.replaceChildren(img)
  prepareDownload($('#download'), img, current)
}
new ResizeObserver(drawScene).observe(result)
function showScene(scene) {
  current = scene
  result.hidden = !scene
  $('#draw-tools').hidden = !!scene
  $('#result-tools').hidden = !scene
  canvas.inert = !!scene
  $('.paper-tools').hidden = !!scene
  if (scene) drawScene()
  else result.replaceChildren()
  persist()
}
if (current) {
  // Preserve a picture made by v1 when updating an installed app.
  if (!current.id) {
    const saved = pictures.find((p) => p.seed === current.seed && p.name === current.name)
    current.id = drawingId().id
    last = current
    if (saved) {
      saved.id = current.id
      save('pictures', pictures)
    }
  }
  showScene(current)
}

let sparkleTimer
function stopGlitter() {
  clearTimeout(sparkleTimer)
  fx.hidden = true
  fx.replaceChildren()
}
function glitter(inks) {
  stopGlitter()
  void fx.offsetWidth
  const tones = ['#fff', '#ffcd38', '#af7bff', ...inks.map((i) => colors[i])]
  for (let i = 0; i < 64; i++) {
    const star = document.createElement('i')
    star.style.cssText = `--x:${Math.random() * 105 - 52}vw;--y:${Math.random() * 80 - 40}vh;--w:${Math.random() * 47 + 13}px;--c:${tones[i % tones.length]};--d:${Math.random() * 0.23}s`
    fx.append(star)
  }
  fx.hidden = false
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function transform() {
  if (busy || current || drawing.busy || dialog.open) return
  if (!drawing.ink) {
    toast('Проведи пальцем по листу!')
    if (!reduced.matches)
      $('#placeholder').animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.045)' }, { transform: 'scale(1)' }],
        { duration: 420 },
      )
    return
  }
  busy = true
  const start = performance.now()
  hideSizes()
  try {
    pop(true)
    if (!reduced.matches) glitter(drawing.ink.inks)
    const { id, seed } = drawingId()
    const saved = pictures.find((p) => p.id === id)
    const scene = saved ||
      (last?.id === id ? last : null) || {
        ...(await recognize(
          drawing.ink,
          drawing.render,
          seed,
          pictures.map((p) => p.name),
        )),
        id,
      }
    if (!reduced.matches) await wait(Math.max(0, 670 - (performance.now() - start)))
    if (!saved) {
      pictures.unshift(scene)
      pictures.length = Math.min(48, pictures.length)
      save('pictures', pictures)
    }
    last = scene
    showScene(scene)
  } finally {
    if (!fx.hidden) sparkleTimer = setTimeout(stopGlitter, 850)
    busy = false
  }
}
// Some browsers suppress the synthesized click immediately after a multi-finger
// gesture. Handle a tap that starts AND finishes on the wand, once.
magic.onclick = transform
magic.addEventListener(
  'touchend',
  (event) => {
    if (!event.cancelable || event.touches.length > 0) return
    event.preventDefault()
    const touch = event.changedTouches[0]
    if (document.elementFromPoint(touch.clientX, touch.clientY) === magic) transform()
  },
  { passive: false },
)
$('#edit').onclick = () => {
  if (!busy) {
    stopGlitter()
    showScene(null)
  }
}
$('#fresh').onclick = () => {
  if (busy || locked()) return
  stopGlitter()
  sheet = newSheet()
  last = null
  showScene(null)
  drawing.clear()
  chooseColor(colorIndex)
}

// Render the very same SVG the child sees. Preparing the PNG in advance lets
// the download start in the button's user gesture, including on mobile Safari.
function prepareDownload(button, image, scene) {
  button.disabled = true
  button.onclick = null
  const source = image.src
  const valid = () => button.isConnected && image.isConnected && image.src === source
  function fail() {
    if (!valid()) return
    button.disabled = false
    button.onclick = () => toast('Не получилось подготовить PNG. Попробуйте открыть картинку заново.')
  }
  image
    .decode()
    .then(() => {
      if (!valid()) return
      const output = document.createElement('canvas')
      const scale = 1920 / Math.max(image.naturalWidth, image.naturalHeight)
      output.width = Math.round(image.naturalWidth * scale)
      output.height = Math.round(image.naturalHeight * scale)
      output.getContext('2d').drawImage(image, 0, 0, output.width, output.height)
      output.toBlob((blob) => {
        if (!valid()) return
        if (!blob) {
          fail()
          return
        }
        button.disabled = false
        button.onclick = () => {
          if (locked()) return
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = 'Каляки — ' + titles[scene.name] + '.png'
          document.body.append(link)
          link.click()
          link.remove()
          setTimeout(() => URL.revokeObjectURL(link.href), 30000)
        }
      }, 'image/png')
    })
    .catch(fail)
}
function preview(index) {
  if (locked()) return
  const scene = pictures[index]
  const body = modal(
    titles[scene.name],
    `
    <img id="view" alt="${titles[scene.name]}">
    <div class="actions">
      <button class="secondary">Назад</button>
      <button class="primary">Скачать</button>
      <button class="secondary" id="delete" aria-label="Удалить из галереи"><svg viewBox="0 0 32 32"><use href="#bin"/></svg></button>
    </div>`,
    true,
  )
  $('#view').src = artURL(scene)
  body.querySelector('.secondary').onclick = gallery
  prepareDownload(body.querySelector('.primary'), $('#view'), scene)
  $('#delete').onclick = () => {
    const check = modal(
      'Удалить картинку?',
      `<div class="actions"><button class="secondary">Отмена</button><button class="primary">Удалить</button></div>`,
    )
    check.querySelector('.secondary').onclick = () => preview(index)
    check.querySelector('.primary').onclick = () => {
      pictures.splice(index, 1)
      save('pictures', pictures)
      gallery()
    }
  }
}
function gallery() {
  if (locked() || busy || drawing.busy) return
  const body = modal(
    'Мои рисунки',
    pictures.length
      ? '<div class="grid"></div>'
      : '<div class="empty"><img src="assets/dragon.webp" alt=""><p>Здесь появятся твои картинки. Нарисуй что-нибудь и нажми «Оживить!»</p><button class="primary wide">Рисовать</button></div>',
    !!pictures.length,
  )
  if (!pictures.length) {
    body.querySelector('button').onclick = () => dialog.close()
    return
  }
  pictures.forEach((scene, i) => {
    const el = document.createElement('button')
    const img = new Image()
    img.alt = titles[scene.name]
    img.loading = 'lazy'
    img.src = artURL(scene)
    el.append(img)
    el.onclick = () => preview(i)
    body.querySelector('.grid').append(el)
  })
}
$('#gallery').onclick = gallery
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('./sw.js')
    .catch(() => toast('Для запуска без интернета откройте приложение по HTTPS'))
