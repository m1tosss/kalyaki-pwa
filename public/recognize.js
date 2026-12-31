import { colors } from './pencils.js'

export const shapes = [
  'house',
  'car',
  'airplane',
  'bird',
  'butterfly',
  'sailboat',
  'fish',
  'flower',
  'cat',
  'tree',
  'sun',
  'star',
  'tiger',
  'lion',
  'fox',
  'bear',
  'rabbit',
  'dog',
  'panda',
  'elephant',
  'giraffe',
  'owl',
  'hedgehog',
  'raccoon',
]
const layers = [12, 24, 44]
const sampleSide = 24
const features = layers.at(-1) * (sampleSide / 2 ** layers.length) ** 2
const parameters =
  layers.reduce((n, count, i) => n + count * ((layers[i - 1] || 1) * 9 + 1), 0) +
  shapes.length * (features + 1)
const weights = fetch('./assets/sketches.bin')
  .then(async (response) => {
    if (!response.ok) return null
    const w = new Float32Array(await response.arrayBuffer())
    return w.length === parameters ? w : null
  })
  .catch(() => null)

// 3x3 convolution with fused batch norm, ReLU and 2x2 max pooling. CHW layout.
export function classify(input, w) {
  let offset = 0,
    size = sampleSide,
    channels = 1
  for (const count of layers) {
    const half = size / 2
    const out = new Float32Array(half * half * count)
    const biases = offset + count * channels * 9
    for (let k = 0; k < count; k++) {
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          let v = w[biases + k]
          for (let c = 0; c < channels; c++) {
            const start = c * size * size + y * size + x
            const center = offset + (k * channels + c) * 9 + 4
            for (let j = y === 0 ? 0 : -1; j <= (y === size - 1 ? 0 : 1); j++)
              for (let i = x === 0 ? 0 : -1; i <= (x === size - 1 ? 0 : 1); i++)
                v += input[start + j * size + i] * w[center + j * 3 + i]
          }
          const idx = (k * half + (y >> 1)) * half + (x >> 1)
          if (v > out[idx]) out[idx] = v
        }
    }
    input = out
    offset = biases + count
    channels = count
    size = half
  }
  const scores = shapes
    .map((name, k) => {
      let v = w[offset + shapes.length * input.length + k]
      for (let i = 0; i < input.length; i++) v += input[i] * w[offset + k * input.length + i]
      return { name, v }
    })
    .sort((a, b) => b.v - a.v)
  const confidence = 1 / scores.reduce((s, t) => s + Math.exp(t.v - scores[0].v), 0)
  return { name: scores[0].name, confidence }
}

const rgb = colors.map((color) =>
  color
    .slice(1)
    .match(/../g)
    .map((s) => parseInt(s, 16)),
)
function nearest(data, p, available) {
  let idx = 0,
    min = Infinity
  rgb.forEach(([r, g, b], i) => {
    if (!available.has(i)) return
    const d = (r - data[p]) ** 2 + (g - data[p + 1]) ** 2 + (b - data[p + 2]) ** 2
    if (d < min) {
      idx = i
      min = d
    }
  })
  return min < 180 ? idx : -1
}

// Inspect visible ink only. Erased or painted-over colors should not reappear.
export function examine(canvas, strokes) {
  const available = new Set(strokes.map((s) => s.ink).filter((i) => i >= 0))
  if (!available.size) return null
  const scale = 520 / Math.max(canvas.width, canvas.height)
  const small = document.createElement('canvas')
  const w = (small.width = Math.round(canvas.width * scale))
  const h = (small.height = Math.round(canvas.height * scale))
  const ctx = small.getContext('2d')
  ctx.drawImage(canvas, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  let x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1,
    area = 0
  const amounts = colors.map((_, i) => ({ i, count: 0, top: 0, bottom: 0 }))
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 35) continue
      area++
      x0 = Math.min(x, x0)
      x1 = Math.max(x, x1)
      y0 = Math.min(y, y0)
      y1 = Math.max(y, y1)
    }
  if (!area) return null
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const p = (y * w + x) * 4
      if (data[p + 3] < 35) continue
      const color = amounts[nearest(data, p, available)]
      if (!color) continue // blended edge
      color.count++
      if (y < y0 + (y1 - y0) * 0.43) color.top++
      else color.bottom++
    }
  const used = amounts.filter((a) => a.count).sort((a, b) => b.count - a.count)
  if (!used.length) used.push(amounts[[...available].at(-1)])
  const most = (key) => used.reduce((a, b) => (a[key] >= b[key] ? a : b)).i
  return {
    inks: used.map((a) => a.i),
    top: most('top'),
    bottom: most('bottom'),
    x: x0 / w,
    y: y0 / h,
    width: (x1 + 1 - x0) / w,
    height: (y1 + 1 - y0) / h,
    area,
    aspect: w / h,
  }
}

// Simple marks still get an illustration. Rotate through different subjects on
// new sheets and keep highly confident object recognition independent of history.
const suggestions = [
  ['fox', 'tiger', 'raccoon', 'bird', 'flower', 'hedgehog', 'car'],
  ['tiger', 'lion', 'fox', 'giraffe', 'cat', 'sailboat', 'dog'],
  ['lion', 'tiger', 'giraffe', 'sun', 'star', 'owl', 'fox'],
  ['rabbit', 'hedgehog', 'panda', 'tree', 'butterfly', 'owl', 'flower'],
  ['elephant', 'bear', 'panda', 'fish', 'airplane', 'sailboat', 'raccoon'],
  ['owl', 'raccoon', 'fox', 'cat', 'star', 'butterfly', 'elephant'],
  ['rabbit', 'dog', 'lion', 'flower', 'cat', 'butterfly', 'panda'],
  ['panda', 'raccoon', 'tiger', 'owl', 'bear', 'hedgehog', 'star'],
]
export function imagine(ratio, color, recent, seed) {
  const preferred = suggestions[color]
  const wide = ['fox', 'tiger', 'hedgehog', 'elephant', 'dog', 'fish', 'sailboat', 'airplane']
  const tall = ['giraffe', 'rabbit', 'lion', 'owl', 'tree', 'flower', 'bird']
  const ideas = ratio > 2 ? wide : ratio < 0.58 ? tall : preferred
  const choices = [...ideas, ...preferred.filter((name) => ideas.includes(name))].filter(
    (name) => !recent.slice(0, 5).includes(name),
  )
  return choices[seed % choices.length]
}

export async function recognize(ink, render, seed, recent) {
  const { x, y, width, height, inks, aspect, area } = ink
  const ratio = (width * aspect) / height
  const w = await weights
  let name,
    confidence = 0
  const fill = area / (width * height * 520 ** 2 * Math.min(aspect, 1 / aspect))
  if (w && ratio > 0.21 && ratio < 4.8 && area > 20 && fill < 0.64) {
    const sample = document.createElement('canvas')
    sample.width = sample.height = 96
    const ctx = sample.getContext('2d')
    const s = 79 / Math.max(width * aspect, height)
    ctx.translate(48 - (x + width / 2) * aspect * s, 48 - (y + height / 2) * s)
    render(ctx, aspect * s, s, 6.5)
    const px = ctx.getImageData(0, 0, 96, 96).data
    const input = new Float32Array(24 * 24)
    for (let row = 0; row < 96; row++)
      for (let col = 0; col < 96; col++) {
        input[(row >> 2) * 24 + (col >> 2)] += px[(row * 96 + col) * 4 + 3] / (16 * 255)
      }
    ;({ name, confidence } = classify(input, w))
  }
  const certain = confidence > 0.62
  if (!certain) name = imagine(ratio, inks[0], recent, seed)
  return { name, inks, top: ink.top, bottom: ink.bottom, seed, certain }
}
