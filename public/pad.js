import { colors } from './pencils.js'
import { examine } from './recognize.js'

function projection(aspect, width, height) {
  const w = Math.min(width, height * aspect),
    h = w / aspect
  return { w, h, x: (width - w) / 2, y: (height - h) / 2 }
}

function drawPart(ctx, stroke, frame, from, fixedWidth) {
  const { w, h, x, y } = frame
  const { ink, points } = stroke
  const diameter = stroke.size * Math.min(w, h)
  ctx.globalCompositeOperation = ink < 0 ? 'destination-out' : 'source-over'
  ctx.strokeStyle = colors[ink] || '#000'
  ctx.lineWidth = ink < 0 ? diameter : fixedWidth || diameter
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x + w * points[from], y + h * points[from + 1])
  if (points.length === 2) ctx.lineTo(x + w * points[0] + 0.001, y + h * points[1])
  for (let i = from + 2; i < points.length; i += 2) ctx.lineTo(x + w * points[i], y + h * points[i + 1])
  ctx.stroke()
}

export function pad(canvas, initial, options) {
  const ctx = canvas.getContext('2d')
  const touches = new Map()
  const strokes = initial
  const redo = []
  let ink = null
  function render(context, width, height, fixedWidth) {
    for (const stroke of strokes)
      drawPart(context, stroke, projection(stroke.aspect, width, height), 0, fixedWidth)
  }
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    render(ctx, canvas.width, canvas.height)
  }
  function update() {
    ink = strokes.length ? examine(canvas, strokes) : null
    options.change(ink, strokes.length > 0, redo.length > 0)
  }
  const observer = new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5, 2300 / Math.max(width, height))
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    touches.clear()
    redraw()
    update()
  })
  observer.observe(canvas)
  function append(event) {
    const stroke = touches.get(event.pointerId)
    if (!stroke) return
    const { points } = stroke
    const rect = canvas.getBoundingClientRect()
    const samples = event.getCoalescedEvents?.()
    const from = Math.max(0, points.length - 2)
    for (const e of samples?.length ? samples : [event]) {
      const x = Math.round(((e.clientX - rect.x) / rect.width) * 10000) / 10000
      const y = Math.round(((e.clientY - rect.y) / rect.height) * 10000) / 10000
      if (
        points.length &&
        Math.hypot((x - points.at(-2)) * rect.width, (y - points.at(-1)) * rect.height) < 1
      )
        continue
      points.push(x, y)
    }
    drawPart(ctx, stroke, projection(stroke.aspect, canvas.width, canvas.height), from)
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || !options.enabled()) return
    const rect = canvas.getBoundingClientRect()
    const { ink: color, width } = options.tool()
    if (color < 0 && !strokes.length) return
    const stroke = {
      ink: color,
      size: width / Math.min(rect.width, rect.height),
      aspect: canvas.width / canvas.height,
      points: [],
    }
    strokes.push(stroke)
    redo.length = 0
    touches.set(e.pointerId, stroke)
    canvas.setPointerCapture(e.pointerId)
    options.start()
    append(e)
  }
  canvas.onpointermove = append
  function finish(e) {
    if (!touches.has(e.pointerId)) return
    if (e.type === 'pointerup') append(e)
    touches.delete(e.pointerId)
    if (!touches.size) update()
  }
  canvas.onlostpointercapture = canvas.onpointerup = canvas.onpointercancel = finish
  return {
    render,
    strokes,
    get ink() {
      return ink
    },
    get busy() {
      return !!touches.size
    },
    undo() {
      if (strokes.length) {
        redo.push(strokes.pop())
        redraw()
        update()
      }
    },
    redo() {
      if (redo.length) {
        strokes.push(redo.pop())
        redraw()
        update()
      }
    },
    clear() {
      strokes.length = redo.length = 0
      redraw()
      update()
    },
    stop() {
      if (touches.size) {
        touches.clear()
        update()
      }
    },
  }
}
