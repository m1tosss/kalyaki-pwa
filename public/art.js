import { colors } from './pencils.js'

export const titles = {
  house: 'Домик',
  car: 'Машинка',
  airplane: 'Самолётик',
  bird: 'Птичка',
  butterfly: 'Бабочка',
  sailboat: 'Кораблик',
  fish: 'Рыбка',
  flower: 'Цветочек',
  cat: 'Котёнок',
  tree: 'Чудо-дерево',
  sun: 'Солнышко',
  star: 'Звёздочка',
  tiger: 'Тигрёнок',
  lion: 'Львёнок',
  fox: 'Лисёнок',
  bear: 'Медвежонок',
  rabbit: 'Зайчонок',
  dog: 'Щенок',
  panda: 'Панда',
  elephant: 'Слонёнок',
  giraffe: 'Жирафёнок',
  owl: 'Совёнок',
  hedgehog: 'Ёжик',
  raccoon: 'Енотик',
}
const gold = '#ffbe30',
  dark = '#362950',
  light = '#fff9e9',
  white = '#fff'
const url = (id) => 'url(#' + id + ')'
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const path = (d, fill = 'none', stroke = 'none', sw = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const line = (d, stroke, sw = 5) => path(d, 'none', stroke, sw)
const oval = (x, y, w, h, fill, stroke = 'none', sw = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const dot = (x, y, r, c, s, sw) => oval(x, y, r, r, c, s, sw)
const box = (x, y, w, h, r, c, s = 'none', sw = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`
const at = (x, y, scale, content, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${content}</g>`
const fade = (opacity, content) => `<g opacity="${opacity}">${content}</g>`
const mirror = (f) => f(1) + '<g transform="scale(-1 1)">' + f(-1) + '</g>'
const gradient = (id, a, b, c = b) =>
  `<linearGradient id="${id}" x2="0.22" y2="1"><stop stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
const puff = (id, a, b, c) =>
  `<radialGradient id="${id}" cx=".37" cy=".29" r=".74"><stop stop-color="${a}"/><stop offset=".7" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`
function mix(a, b, t) {
  const rgb = (v) =>
    v
      .slice(1)
      .match(/../g)
      .map((s) => parseInt(s, 16))
  const other = rgb(b)
  return (
    '#' +
    rgb(a)
      .map((value, i) =>
        Math.round(value * (1 - t) + other[i] * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
const tint = (c, t) => mix(c, '#ffffff', t)
const shade = (c, t) => mix(c, '#352254', t)
const glint = (x, y, size, color = white) =>
  at(x, y, size, path('M0-1Q.1-.12.8 0Q.1.12 0 1Q-.1.12-.8 0Q-.1-.12 0-1', color))
const eye = (x, y, r = 1) =>
  at(x, y, r, oval(0, 0, 13, 17, dark) + dot(-4, -6, 5, white) + dot(5, 4, 2.4, '#c7c9ff'))
function face(x, y, scale = 1) {
  return at(
    x,
    y,
    scale,
    mirror(() => fade(0.77, oval(66, 16, 19, 10, '#ff8696')) + eye(49, -4)) +
      path('M-16 7Q0 12 16 7C15 36-15 36-16 7', dark, dark, 3) +
      path('M-10 20Q0 13 10 20Q0 32-10 20', '#ff808d'),
  )
}
const flower = (x, y, r, c, angle = 0) =>
  at(
    x,
    y,
    r,
    times(6, (i) => at(0, 0, 1, oval(0, -0.52, 0.32, 0.49, c), 60 * i)) + dot(0, 0, 0.37, url('honey')),
    angle,
  )
const cloud = (x, y, r) =>
  at(
    x,
    y,
    r,
    path(
      'M-100 25C-132 23-131-16-98-18C-91-55-64-60-42-53C-16-121 71-91 70-28C109-36 143 21 93 25Z',
      url('cloud'),
    ) + line('M-31-54Q-12-85 21-70', white, 7),
  )

// The sky and ground extend to the viewport edges even on a tall phone.
function setting(name, W, s, rand, paint, accent, variant) {
  const edge = W / 2,
    bottom = 143 * s,
    ocean = name === 'sailboat',
    under = name === 'fish',
    night = name === 'star' || name === 'owl',
    savanna = ['lion', 'giraffe', 'elephant'].includes(name),
    forest = ['fox', 'bear', 'rabbit', 'hedgehog', 'raccoon'].includes(name),
    jungle = ['tiger', 'panda'].includes(name)
  const sky = name === 'airplane' || name === 'sun' || night
  let backdrop = box(-edge, -300, W, 600, 0, url(night ? 'night' : under ? 'sea' : savanna ? 'dawn' : 'sky'))
  let foreground = ''
  if (under) {
    backdrop += fade(
      0.13,
      times(6, (i) => at((i / 6 - 0.45) * W, -310, 1, path('M0 0h60L-30 470H-160Z', white))),
    )
    backdrop += times(28, () => {
      const r = rand() * 16 + 4
      return at(
        (rand() - 0.5) * W,
        rand() * 525 - 295,
        r,
        fade(0.63, dot(0, 0, 1, 'none', '#d2ffff', 0.09) + dot(-0.3, -0.48, 0.18, white)),
      )
    })
  } else if (night) {
    backdrop += times(100, () => dot((rand() - 0.5) * W, rand() * 560 - 300, rand() * 2.2 + 0.6, '#ffeeb9'))
    backdrop += at(
      -edge * 0.69,
      -195,
      0.8,
      path('M32-62C-14-31 7 44 66 38C15 114-86 55-64-20Q-40-78 32-62', url('honey')),
    )
  } else {
    if (name !== 'sun') {
      const sunX = edge * (variant ? 0.62 : -0.61)
      backdrop +=
        fade(0.23, dot(sunX, -182, 75, white) + dot(sunX, -182, 92, white)) +
        dot(sunX, -182, 55, url('honey'), light, 5)
    }
    if (!ocean && name !== 'sun' && !forest && !savanna && !jungle) {
      backdrop += fade(
        0.55,
        at(
          edge * (variant ? -0.49 : 0.49),
          -62,
          0.76,
          ['#ff829c', '#ffbe71', '#fff284', '#78f7c4', '#9dd6ff', '#c6a0fa']
            .map((c, i) => {
              const r = 285 - i * 19
              return line(`M-${r} 0a${r} ${r} 0 0 1 ${2 * r} 0`, c, 20)
            })
            .join(''),
        ),
      )
    }
    if (!ocean && name !== 'sun' && !forest && !savanna && !jungle)
      backdrop += cloud(edge * (variant ? -0.49 : 0.49) + (variant ? 184 : -184), -66, 1)
    backdrop += times(Math.ceil(W / 230) + 2, (i) =>
      cloud(-edge + i * 228 - 28, rand() * 140 - 142, 0.6 + rand() * 0.61),
    )
    backdrop += cloud(edge * 0.84, -185, 0.68) + cloud(-edge * 0.9, -79, 1.15)
  }
  if (sky) {
    backdrop += times(Math.ceil(W / 175) + 3, (i) => cloud(-edge + i * 176 - 65, rand() * 53 + 190, 1.85))
    backdrop += box(-edge, 254, W, 60, 0, '#e1f3ff')
    foreground += times(Math.ceil(W / 185) + 3, (i) => cloud(-edge + i * 185 - 90, rand() * 33 + 290, 1.5))
  } else if (ocean) {
    backdrop += box(-edge, 20, W, 300, 0, url('water'))
    backdrop += times(80, () =>
      box(rand() * W - edge, rand() * 260 + 40, rand() * 58 + 10, rand() * 3 + 1, 2, '#b1faff'),
    )
    foreground += at(
      0,
      bottom - 19,
      1,
      fade(
        0.92,
        path(
          `M-${edge} 0` + times(Math.ceil(W / 120), () => 'q30-12 60 0t60 0') + 'v250H-' + edge + 'Z',
          url('water'),
          '#ecffff',
          6,
        ),
      ),
    )
    foreground += times(24, () =>
      box(rand() * W - edge, rand() * 113 + 160, rand() * 61 + 12, rand() * 4 + 2, 3, '#c7faff'),
    )
  } else {
    backdrop += path(
      `M-${edge} 65 Q-${edge * 0.59} -145 0 40 T${edge} -42V300H-${edge}Z`,
      under ? '#199ac5' : savanna ? '#edbd82' : '#88dce2',
    )
    backdrop += path(
      `M-${edge} 0Q-${edge * 0.61} 124 30 55 T${edge} 14 V300H-${edge}Z`,
      under ? '#3087bb' : savanna ? '#f6cc82' : url('hills'),
    )
    backdrop += path(
      `M-${edge} ${bottom - 20} Q0 ${bottom - 130} ${edge} ${bottom - 27} V300 H-${edge}Z`,
      under ? '#ffcfa0' : url(savanna ? 'goldgrass' : 'grass'),
    )
    if (savanna || forest || jungle) {
      backdrop += mirror(() =>
        times(3, (i) => {
          const x = edge * (0.67 + i * 0.17)
          const size = (0.49 + 0.3 * rand() + 0.14 * i) * Math.min(1.4, 0.64 + W / 1650)
          if (savanna)
            return at(
              x,
              bottom - 67,
              size,
              path('M-16 0Q0-107-55-154L-8-130L21-194L17-116L64-148Q13-95 16 0Z', '#9a6469') +
                oval(-56, -161, 78, 32, '#6fae6b') +
                oval(54, -158, 65, 28, '#69ac75') +
                oval(0, -195, 107, 39, '#9ccf70'),
            )
          if (jungle)
            return at(
              x,
              bottom - 60,
              size,
              line('M0 0V-330', '#519d77', 18) +
                times(4, (k) =>
                  at(
                    0,
                    -70 * k - 60,
                    1,
                    line('M-11 0H11', '#acd875', 9) +
                      path(k % 2 ? 'M0 0Q-68 5-85-59Q-27-58 0 0Z' : 'M0 0Q54 5 78-74Q18-51 0 0Z', '#55b879'),
                  ),
                ),
              -12 + i * 9,
            )
          return at(
            x,
            bottom - 33,
            size,
            line('M0 0v-117', '#8d6a64', 18) +
              times(3, (k) =>
                at(
                  0,
                  -38 - k * 63,
                  1 - k * 0.13,
                  path('M0-155L-98-7Q0 22 98-7Z', ['#32ab95', '#46c39f', '#6ed598'][k]),
                ),
              ),
          )
        }),
      )
    }
    if (!under) {
      backdrop += mirror(() =>
        times(6, (i) =>
          dot(edge * (1 - i * 0.085), bottom - 63, rand() * 46 + 32, url(savanna ? 'goldgrass' : 'bush')),
        ),
      )
      backdrop += times(96, () =>
        oval((rand() - 0.5) * W, bottom + rand() * 167 - 37, rand() * 12 + 3, rand() * 2 + 1, '#cff588'),
      )
      if (name === 'car') {
        backdrop += box(-edge, bottom - 49, W, 114, 0, '#9b95c1', '#fff1c7', 8)
        backdrop += times(Math.ceil(W / 140), (i) => box(i * 140 - edge, bottom + 15, 78, 6, 3, '#ffe8c7'))
      }
      if (name === 'house')
        backdrop += path(
          `M-39 ${bottom - 13}C130 210-40 240-119 300H146Q216 230 39 ${bottom - 13}Z`,
          '#ffdb93',
        )
      foreground += mirror(() =>
        times(12, () => {
          const x = edge * (0.42 + 0.58 * rand()),
            y = rand() * 85 + 222
          return (
            line(`M${x} ${y}q-10 14 0 52`, '#55b875', 4) +
            flower(x, y, rand() * 16 + 9, [white, paint, accent, light][Math.floor(rand() * 4)], rand() * 90)
          )
        }),
      )
    } else {
      foreground += mirror(() =>
        times(7, (i) =>
          at(
            edge * (0.71 + 0.28 * rand()),
            300,
            0.4 + rand() * 0.88,
            path('M0 0C-50-64 12-95-30-174C50-113 0-69 27 0Z', i % 2 ? '#20cebd' : '#1da5a2'),
            rand() * 40 - 22,
          ),
        ),
      )
      foreground += times(35, () =>
        oval((rand() - 0.5) * W, rand() * 75 + 234, rand() * 11 + 2, rand() * 4 + 2, '#ffa976'),
      )
    }
    backdrop += fade(0.23, oval(0, bottom + 1, 185 * s, 24 * s, under ? '#cc6954' : '#3c6476'))
  }
  return { backdrop, foreground }
}

// Each animal is drawn in the same 558 × 600 coordinate system as the other
// subjects, using the child's main ink for fur and other inks for markings.
function animal(name, a, b, trim) {
  const fur = url('paint'),
    accent = url('accent'),
    outline = shade(a, 0.55),
    shadow = shade(b, 0.56)
  const cream = '#fff5df',
    pink = '#ff9ea9',
    cocoa = '#482d4b'
  const ink = a === '#35456b' ? '#1e163b' : shade(a, 0.79)
  const eyes = (x, y, r = 1.2) => mirror(() => eye(x, y, r) + fade(0.8, oval(x + 21, y + 23, 15, 8, pink)))
  const nose = (x, y, r = 1) =>
    at(
      x,
      y,
      r,
      path('M-16-3C-15-16 15-16 16-3Q16 4 0 11Q-16 4-16-3Z', dark) +
        oval(-5, -6, 5, 2, '#ac8daa') +
        line('M0 8v5q-15 17-26 3M0 13q15 17 26 3', dark, 4),
    )
  const muzzle = (y, r = 1) => at(0, y, r, oval(0, 9, 47, 30, cream) + nose(0, 0))
  const ears = (x, y, r, outer = fur, inside = pink) =>
    mirror(() => dot(x, y, r, outer, outline, 6) + dot(x, y, r * 0.58, inside))
  const paws = (fill = fur) =>
    mirror(() => oval(56, 123, 33, 23, fill, outline, 5) + line('M47 132v9m15-9v9', outline, 3))
  const body = (color = fur, belly = cream) =>
    oval(0, 73, 87, 68, color, outline, 6) + oval(0, 84, 48, 53, belly) + paws(color)
  const scarf =
    path('M31 49q11 50 47 64l6-14 17 3Q84 65 51 46Z', accent, shadow, 4) +
    path('M-77 31q77 25 154 0v22q-77 31-154 0Z', accent, shadow, 5) +
    dot(13, 60, 11, url('honey'), cream, 3)
  const head = (fill = fur) => oval(0, -46, 124, 101, fill, outline, 6)
  const whiskers = mirror(() => line('M90-5l46-11m-49 23 43 9', ink, 4))
  const brow = mirror(() => line('M37-77q12-10 27-3', cream, 8))
  const tail = 'M61 113Q164 159 174 61Q180 2 212 17'
  const stripes = mirror(() => path('M114-78Q84-49 112-41L123-49Z M120-22Q67-8 113 5Z', ink))
  switch (name) {
    case 'tiger':
      return (
        line(tail, ink, 39) +
        line(tail, a, 26) +
        line(tail, ink, 29).replace('<path ', '<path stroke-linecap="butt" stroke-dasharray="13 28" ') +
        body() +
        ears(90, -118, 37, ink, cream) +
        head() +
        times(3, (i) =>
          at((i - 1) * 32, -144 + Math.abs(i - 1) * 4, 1, path('M-12 0Q-1 75 13 0Z', ink), (i - 1) * 9),
        ) +
        stripes +
        brow +
        mirror(() => oval(23, 0, 42, 29, cream)) +
        eyes(54, -42) +
        nose(0, -14, 1.05) +
        whiskers +
        mirror(() => dot(43, -2, 2.7, cocoa) + dot(32, 6, 2.3, cocoa) + dot(48, 9, 2, cocoa)) +
        path('M-42 57L-7 69Q0 77 9 69L42 57Q59 88 43 99L0 83L-43 99Q-53 77-42 57', accent, shadow, 5) +
        dot(0, 77, 14, accent, shadow, 4)
      )
    case 'lion':
      return (
        line(tail, outline, 21) +
        line(tail, a, 12) +
        path('M187 32Q180-6 233-25Q218 2 240 7Q239 53 187 32Z', accent, shadow, 5) +
        times(14, (i) => at(0, -49, 1, oval(0, -115, 47, 50, accent, shadow, 5), (360 * i) / 14)) +
        dot(0, -49, 133, b, shadow, 2) +
        body() +
        ears(86, -119, 29, fur, trim) +
        oval(0, -50, 112, 101, fur, outline, 6) +
        path('M-37-141Q-44-152-57-159Q-18-169 14-148L20-166Q51-163 53-126Q7-145-37-116', fur, outline, 4) +
        eyes(52, -49) +
        oval(0, 1, 57, 38, cream) +
        path('M-21 2Q0 10 21 2Q17 33 0 32Q-17 33-21 2Z', dark) +
        oval(0, 23, 13, 7, '#ff838f') +
        nose(0, -14, 1.16) +
        mirror(() => dot(39, 1, 2.5, cocoa) + dot(32, 9, 2.5, cocoa))
      )
    case 'fox':
      return (
        path('M20 115Q116 154 115 56Q111-26 215-51C151 30 277 59 176 129Q89 160 20 115Z', fur, outline, 6) +
        path('M120 32Q127-15 208-45Q180-13 201 46L174 29L168 50L148 25L132 43Z', cream) +
        body() +
        mirror(
          () =>
            path('M36-109Q62-162 124-192Q142-123 111-56Z', fur, outline, 6) +
            path('M68-110Q91-141 111-154L103-80Z', pink) +
            path('M90-171L124-192L128-150Z', ink),
        ) +
        path(
          'M-145-15L-123-45L-135-51Q-94-138 0-137Q94-138 135-51L123-45L145-15L103-12Q52 53 0 58Q-52 53-103-12Z',
          fur,
          outline,
          6,
        ) +
        path('M-124-37Q-62-44 0 7Q62-44 124-37Q69 43 0 55Q-69 43-124-37Z', cream) +
        eyes(55, -51, 1.12) +
        nose(0, 6, 0.94) +
        scarf
      )
    case 'bear':
      return (
        body() +
        ears(90, -120, 44, fur, trim) +
        head() +
        eyes(60, -43, 1.26) +
        muzzle(-13, 1.16) +
        path('M-67 41Q0 63 67 41L63 60Q0 84-63 60Z', accent, shadow, 5) +
        dot(0, 71, 14, url('honey'), cream, 4) +
        flower(87, -118, 26, accent)
      )
    case 'rabbit':
      return (
        dot(91, 101, 27, cream, outline, 4) +
        body() +
        mirror(() => at(60, -139, 1, oval(0, 0, 36, 93, fur, outline, 6) + oval(0, -4, 18, 67, pink), 17)) +
        oval(0, -28, 109, 91, fur, outline, 6) +
        eyes(49, -32, 1.15) +
        box(-8, 19, 16, 15, 4, white, dark, 2) +
        nose(0, 4, 0.83) +
        at(
          -53,
          92,
          0.88,
          line('M0 0L-27-39M0 0L4-46M0 0L28-39', '#259e79', 15) +
            path('M-32-12Q0-29 32-12Q29 28 0 68Q-29 32-32-12Z', accent, shadow, 5) +
            line('M-25 8h19M-16 33H1M9 19h11', shadow, 4),
          -25,
        ) +
        oval(-72, 85, 19, 16, fur, outline, 4) +
        flower(70, -114, 21, trim)
      )
    case 'dog':
      return (
        line('M42 115Q156 129 163 25', outline, 39) +
        line('M42 115Q156 129 163 25', a, 27) +
        body() +
        scarf +
        head() +
        mirror(() =>
          at(
            123,
            -60,
            1,
            oval(0, 0, 41, 88, accent, shadow, 6) + fade(0.4, oval(14, 32, 12, 24, white)),
            -19,
          ),
        ) +
        at(-54, -50, 1, oval(0, 0, 42, 54, accent), 18) +
        eyes(56, -47, 1.24) +
        path('M-20 1Q-20 48 0 45Q20 48 20 1Z', pink, cocoa, 4) +
        line('M0 21v9', '#e66584', 3) +
        mirror(() => oval(21, -2, 31, 21, cream)) +
        nose(0, -16, 1.18)
      )
    case 'panda':
      return (
        body(fur) +
        ears(90, -118, 42, fur, outline) +
        head(cream) +
        mirror(
          () =>
            at(57, -45, 1, oval(0, 0, 34, 48, fur, outline, 4) + eye(0, 0, 1.27), -30) +
            oval(86, -9, 16, 9, pink),
        ) +
        nose(0, -13, 0.86) +
        line('M99 143L145 4', '#339656', 12) +
        path(
          'M133 39Q79 28 90-16Q124-13 133 39ZM121 80Q125 22 182 38Q166 75 121 80Z',
          '#66d67d',
          '#208f67',
          4,
        ) +
        oval(96, 93, 28, 21, accent, shadow, 5)
      )
    case 'elephant':
      return (
        body() +
        mirror(() =>
          at(130, -47, 1, oval(0, 0, 79, 99, fur, outline, 6) + oval(0, -4, 59, 76, accent, shadow, 4), -23),
        ) +
        oval(0, -45, 114, 106, fur, outline, 6) +
        eyes(57, -47) +
        brow +
        mirror(() => path('M40 11Q55 40 95 18Q82 70 29 44Z', cream, outline, 4)) +
        path('M-33-10C-43 92 32 135 89 73Q102 51 77 39Q65 33 55 47Q19 81 30-10', fur, outline, 6) +
        line('M-19 6h25M-11 27h19M-2 48h18', outline, 4) +
        flower(101, -130, 27, trim)
      )
    case 'giraffe':
      return (
        line('M20 96Q100 111 120 31', outline, 12) +
        oval(120, 31, 12, 21, accent, shadow, 5) +
        path('M-94 127Q-112 35-43 42L-40-78H40L45 40Q111 46 89 127Z', fur, outline, 6) +
        oval(0, 103, 50, 40, cream) +
        paws(accent) +
        dot(22, 26, 13, accent) +
        dot(-20, 54, 16, accent) +
        mirror(
          () =>
            line('M50-147l8-47', outline, 15) +
            dot(58, -195, 16, accent, shadow, 4) +
            path('M76-127Q110-177 158-149Q136-86 78-106Z', fur, outline, 6) +
            line('M96-123l33-14', pink, 10),
        ) +
        oval(0, -89, 101, 86, fur, outline, 5) +
        dot(2, -147, 14, accent) +
        dot(26, -126, 9, accent) +
        eyes(49, -97, 1.05) +
        oval(0, -40, 79, 45, cream, outline, 5) +
        mirror(() => oval(26, -49, 6, 8, cocoa)) +
        line('M-19-29Q0-12 19-29', cocoa, 5)
      )
    case 'owl':
      return (
        line('M-211 144Q8 111 213 145', '#6b4260', 29) +
        line('M-210 139Q0 108 213 140', '#b06c55', 15) +
        mirror(() => line('M35 105v32M50 106v31M65 107v31', gold, 12)) +
        oval(0, 24, 116, 100, fur, outline, 6) +
        oval(0, 50, 74, 68, cream) +
        mirror(() => at(109, 42, 1, oval(0, 0, 33, 77, accent, shadow, 5), -28)) +
        times(3, (i) => line('M' + (-45 + i * 34) + ' 73q11 14 22 0', b, 7)) +
        path('M-137-161L-76-134Q0-172 76-134L137-161L131-82C163 100-163 100-131-82Z', fur, outline, 6) +
        mirror(
          () =>
            dot(57, -56, 58, cream, outline, 4) +
            dot(54, -54, 36, accent, shadow, 4) +
            eye(52, -53, 1.67) +
            oval(81, 6, 15, 8, pink),
        ) +
        path('M-20-10L0-27L20-10L0 12Z', url('honey'), '#dd7e31', 4)
      )
    case 'hedgehog':
      return (
        path(
          'M-166 105L-220 76L-181 54L-228 10L-181-9L-222-62L-166-55L-178-113L-127-97L-112-151L-76-119L-41-173L-15-128L42-155L41-100L107-124L96-65L146-69L135 2L173 22Q144 165-166 105Z',
          accent,
          shadow,
          6,
        ) +
        oval(-20, 81, 133, 57, fur, outline, 6) +
        paws() +
        path(
          'M-107 75C-144-39-22-99 74-54Q93-47 143 7L207 33Q191 131 15 122Q-84 118-107 75Z',
          fur,
          outline,
          6,
        ) +
        dot(-34, -26, 29, fur, outline, 5) +
        dot(-34, -26, 17, pink) +
        eye(67, 7, 1.2) +
        oval(43, 38, 22, 12, pink) +
        dot(201, 29, 22, cocoa) +
        dot(194, 21, 6, white) +
        line('M98 64Q112 82 134 63', dark, 5) +
        at(
          -90,
          -133,
          1,
          dot(0, 0, 30, '#ff596d', '#ba3b67', 4) +
            line('M0-28l8-25', '#663e48', 6) +
            path('M3-38q-42 9-44-18q38-5 44 18', '#4ed675') +
            glint(-7, -8, 10),
        )
      )
    case 'raccoon':
      return (
        line(tail, outline, 73) +
        line(tail, a, 64) +
        line(tail, ink, 65).replace('<path ', '<path stroke-linecap="butt" stroke-dasharray="30 33" ') +
        body() +
        mirror(
          () =>
            path('M40-99Q68-176 110-174Q144-136 120-75Z', fur, outline, 6) +
            path('M79-114L106-149L110-103Z', cream),
        ) +
        path('M-142-20Q-103-144 0-140Q103-144 142-20L118-18L134-4Q0 107-134-4L-118-18Z', fur, outline, 6) +
        mirror(() => path('M7-39Q76-113 124-31Q70 21 15-9Z', ink, cream, 5) + eye(58, -41, 1.27)) +
        muzzle(-5, 0.9) +
        scarf
      )
  }
}

function character(scene, a, b, trim) {
  const A = url('paint'),
    B = url('accent'),
    G = url('honey'),
    I = shade(a, 0.46),
    J = shade(b, 0.43)
  const shine = fade(0.58, line('M-100-72Q-78-99-42-100', white, 10))
  const wheel = (x) =>
    at(
      x,
      95,
      1,
      dot(0, 0, 48, dark, '#2d305b', 4) +
        dot(0, 0, 33, '#cde3ff', '#64628b', 7) +
        dot(0, 0, 19, B, white, 4) +
        dot(-5, -6, 6, light),
    )
  const window = (x) =>
    at(
      x,
      26,
      1,
      box(-35, -36, 70, 72, 16, '#a8eeff', shade(b, 0.42), 10) +
        box(-34, -35, 68, 70, 15, url('glass'), white, 6) +
        line('M0-34v68M-34 0H34', white, 7) +
        box(-44, 33, 88, 11, 5, G),
    )
  switch (scene.name) {
    default:
      return animal(scene.name, a, b, trim)
    case 'house':
      return (
        box(75, -139, 52, 111, 8, B, J, 6) +
        box(65, -148, 72, 24, 7, B, J, 6) +
        path('M-161-19L0-153 161-19V124Q161 143 142 143H-140Q-161 143-161 124Z', A, I, 6) +
        box(-169, 112, 338, 30, 10, trim, I, 5) +
        path(
          'M-204-27L-20-184Q0-203 20-184L204-27C224-6 202 20 180 6L0-138-180 6C-202 20-224-6-204-27Z',
          B,
          J,
          7,
        ) +
        fade(0.66, line('M-180-29L-19-165Q0-183 18-167L80-115', white, 8)) +
        dot(0, -68, 37, url('glass'), light, 9) +
        line('M0-104v72M-35-68H35', light, 7) +
        window(-103) +
        window(103) +
        path('M-44 143V53a44 44 0 0 1 88 0V143Z', B, light, 8) +
        dot(23, 88, 9, G, J, 3) +
        path('M0 72C-51 42-9 24 0 45C9 24 51 42 0 72', light) +
        mirror(
          () =>
            dot(170, 116, 31, url('bush')) +
            dot(139, 123, 24, url('bush')) +
            flower(153, 116, 14, light) +
            flower(179, 101, 12, trim),
        )
      )
    case 'car':
      return (
        path(
          'M-168-20L-127-97Q-108-133-64-133H40Q80-131 99-101L154-18L195-2Q220 12 216 64Q216 99 180 99H-183Q-218 99-218 62V28Q-218-15-168-20Z',
          A,
          I,
          7,
        ) +
        path('M-131-29L-100-87Q-89-105-62-105H-31V-29Z', url('glass'), light, 7) +
        path('M-7-105H37Q63-105 77-80L111-29H-7Z', url('glass'), light, 7) +
        line('M-188 6H146', tint(a, 0.43), 8) +
        box(-227, 63, 455, 35, 17, B, J, 5) +
        box(-215, 4, 25, 39, 11, '#ff6477', light, 4) +
        dot(182, 29, 21, G, white, 6) +
        wheel(127) +
        wheel(-129) +
        face(0, 40, 0.75) +
        line('M-117-61l22-34M57-46l14-20', white, 7)
      )
    case 'airplane':
      return at(
        0,
        0,
        0.97,
        path('M-35-35L-115-153Q-121-175-70-169L70-54Z', B, J, 6) +
          path(
            'M-176 22Q-205-15-242-114Q-242-136-192-125L-120-49L76-74Q174-86 220-18C269 77 19 96-176 22Z',
            A,
            I,
            7,
          ) +
          path('M65-70Q153-87 196-34L64-25Z', url('glass'), light, 7) +
          line('M132-67l-5 38', white, 6) +
          fade(0.55, line('M-190-87l32 48M-127-30L36-50', white, 7)) +
          times(4, (i) => dot(-118 + 46 * i, -8 - i * 3, 16, url('glass'), light, 5)) +
          path('M-31 37L-143 134Q-165 159-86 153L79 50Q89 27-31 37Z', B, J, 7) +
          line('M-46 72l-67 58', tint(b, 0.5), 8) +
          face(146, 5, 0.65),
        -9,
      )
    case 'bird':
      return (
        mirror(() => line('M31 77l5 56m-19 6q19-15 43 2', '#bc653e', 11)) +
        path('M-94 86Q-242 61-226-24Q-217-41-192-20L-88 15Q-231-87-160-76L-57-11Z', B, J, 6) +
        path('M-63-69Q-105-186-39-149Q-18-143 3-114Q0-186 43-152Q80-127 46-77Z', B, J, 5) +
        oval(0, 0, 144, 122, A, I, 6) +
        oval(21, 51, 95, 63, tint(a, 0.7)) +
        shine +
        path('M-72 49Q-83-19-167-11Q-216-1-185 20Q-203 47-175 49Q-145 105-72 49Z', B, J, 6) +
        line('M-166 14l46 5M-158 39l34-3', tint(b, 0.48), 7) +
        eye(-20, -29, 1.22) +
        eye(92, -29, 1.22) +
        oval(-48, -3, 20, 11, '#ff94a0') +
        oval(111, -3, 16, 10, '#ff94a0') +
        path('M10-6Q36-30 63-6Q40 35 10-6Z', G, '#e87933', 4)
      )
    case 'sailboat':
      return (
        line('M0-182V70', '#815276', 12) +
        path('M-5-181Q45-207 105-173L78-156 105-133Q39-158-5-134Z', B, J, 4) +
        path('M-17-138Q-111-87-164 18L-17 18Z', B, J, 6) +
        path('M17-116Q137-59 175 18H17Z', tint(a, 0.68), I, 6) +
        path('M32-75Q93-43 121-4H32Z', A) +
        path('M-215 40H215Q181 133 119 141H-121Q-182 134-215 40Z', A, I, 7) +
        box(-220, 33, 440, 23, 11, B, J, 5) +
        times(5, (i) => dot(-120 + i * 60, 87, 18, url('glass'), light, 6)) +
        glint(-72, -29, 37, trim)
      )
    case 'fish':
      return (
        path('M-85-39Q-248-164-220-59Q-194 0-220 59Q-247 149-86 40Z', B, J, 7) +
        path('M-77-50Q-150-210 62-104L74-63ZM-60 61Q-136 211 72 92Z', B, J, 6) +
        oval(21, 0, 165, 113, A, I, 7) +
        fade(0.65, line('M-72-75Q-25-103 40-92', light, 9)) +
        path('M-70-92Q-11 0-70 92L-102 75Q-64 0-102-75Z', tint(a, 0.6)) +
        path('M-4 19Q-54-16-72 32Q-95 93-4 19Z', B, J, 5) +
        face(99, -5, 0.93) +
        times(4, (i) => glint(i * 34 - 110, -25 - (i % 2) * 13, 10, light))
      )
    case 'butterfly':
      return (
        mirror(
          () =>
            path('M12 9C78-95 237 45 148 129Q71 185 12 9Z', B, J, 6) +
            path('M10 23C-10-137 236-225 208-105Q209 6 98 34Q50 44 10 23Z', A, I, 6) +
            at(123, -66, 1, oval(0, 0, 38, 77, B, light, 5), 43) +
            dot(131, -74, 19, trim) +
            dot(100, 85, 32, A, light, 6) +
            glint(98, 83, 17) +
            dot(63, -18, 12, light) +
            line('M11-55Q24-135 76-145', dark, 6) +
            dot(76, -146, 11, G, dark, 4),
        ) +
        oval(0, 51, 31, 86, G, '#a14b68', 5) +
        dot(0, -13, 58, url('honey'), '#b76063', 6) +
        face(0, -15, 0.59)
      )
    case 'flower':
      return (
        line('M0-36V140', '#28995e', 19) +
        mirror(
          () =>
            path('M0 128Q11 36 123 61Q107 139 0 128Z', '#60d077', '#229d76', 5) +
            line('M16 116L86 80', '#c8ff80', 7),
        ) +
        at(
          0,
          -54,
          1,
          times(10, (i) =>
            at(
              0,
              0,
              1,
              oval(0, -107, 45, 58, i % 2 ? A : B, i % 2 ? I : J, 4) +
                fade(0.65, oval(-9, -141, 15, 7, white)),
              i * 36,
            ),
          ) +
            dot(0, 0, 79, G, '#fff5b0', 7) +
            face(0, 0, 0.8),
        )
      )
    case 'cat':
      return (
        line('M76 117Q230 133 199-11Q185-49 164-19', I, 48) +
        line('M76 117Q230 133 199-11Q185-49 164-19', a, 37) +
        oval(0, 68, 109, 76, A, I, 6) +
        oval(0, 76, 71, 66, tint(a, 0.7)) +
        mirror(() => oval(69, 127, 44, 21, A, I, 5)) +
        box(-87, 43, 174, 34, 17, B, J, 6) +
        dot(0, 78, 19, G, '#db8733', 4) +
        path(
          'M-132-33Q-145-177-116-172Q-103-178-52-126Q0-144 52-126Q103-178 116-172Q145-177 132-33C146 96-146 96-132-33Z',
          A,
          I,
          7,
        ) +
        mirror(
          () =>
            path('M76-115Q125-179 114-86Z', '#ffa9b1') +
            eye(60, -43, 1.3) +
            oval(84, -15, 21, 11, '#ff93af') +
            line('M111-8l47-8M109 5l43 10', dark, 4),
        ) +
        times(3, (i) => oval((i - 1) * 24, -112 + Math.abs(i - 1) * 4, 8, 19, I)) +
        path('M-13-24Q0-30 13-24L0-10Z', dark, dark, 5) +
        line('M-27-1Q-16 15 0-8Q16 15 27-1', dark, 5)
      )
    case 'tree':
      return (
        path('M-66 141Q-27 90-36-38H36Q27 90 66 141Z', '#d58d57', '#96566c', 6) +
        line('M-8 39Q-13 100-31 124', '#ffc077', 8) +
        path(
          'M-84 48C-192 79-217-66-146-78C-169-135-110-172-64-148C-36-224 67-208 78-150Q170-164 166-69C236 14 142 87 85 48Q-3 100-84 48Z',
          A,
          I,
          6,
        ) +
        fade(0.47, line('M-133-90Q-133-142-81-132M-37-151Q-10-192 38-158', light, 10)) +
        mirror(
          () =>
            dot(127, -44, 27, B, J, 4) +
            line('M124-69l11-19', dark, 6) +
            glint(117, -53, 8) +
            flower(87, -109, 20, light),
        ) +
        face(0, -25, 1.08)
      )
    case 'sun':
      return (
        times(14, (i) => at(0, 0, 1, path('M-20-141Q0-260 20-141Z', B, J, 5), (i * 360) / 14)) +
        dot(0, 0, 137, A, I, 6) +
        fade(0.65, line('M-91-69Q-59-106-21-112', white, 12)) +
        face(0, 5, 1.35)
      )
    case 'star':
      return at(
        0,
        5,
        1.03,
        path(
          'M-27-158Q0-213 27-158L70-77 165-62Q218-55 175-12L109 52 124 146Q129 192 82 168L0 124-82 168Q-129 192-124 146L-109 52-175-12Q-218-55-165-62L-70-77Z',
          A,
          tint(b, 0.5),
          9,
        ) +
          line('M-140-38l78-12q12-1 19-17l38-70', light, 9) +
          face(0, 8, 1.14) +
          glint(112, -8, 17, light) +
          glint(-72, 96, 23, light),
        -7,
      )
  }
}

export function illustration(scene, ratio = 1.6) {
  const W = 600 * ratio
  const s = Math.min(1.02, W / 558)
  const palette = scene.inks.map((c) => colors[c])
  let a = palette[0],
    b = palette[1] || tint(a, 0.48)
  if (scene.name === 'house' && scene.top !== scene.bottom) {
    a = colors[scene.bottom]
    b = colors[scene.top]
  }
  const trim = palette[2] || tint(b, 0.61)
  let seed = scene.seed
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const defs =
    gradient('sky', mix('#6bcaff', a, 0.14), '#d0f7ff', '#fff6ce') +
    gradient('cloud', '#ffffff', '#f3ffff', '#d1eafe') +
    gradient('dawn', '#ff97aa', '#ffe4a3', '#fece8f') +
    gradient('goldgrass', '#fff09d', '#ffc372', '#ff9970') +
    gradient('night', '#40379e', '#7860dd', '#fea8df') +
    gradient('water', '#45e0e8', '#33b7fa', '#227bd6') +
    gradient('sea', '#a2ffeb', '#39baf2', '#4274e8') +
    gradient('hills', '#bff099', '#40cfb8') +
    gradient('grass', '#d5f883', '#a6e66c', '#56ca8d') +
    puff('bush', '#b1ee75', '#68d77b', '#42ba90') +
    puff('honey', '#fffdae', '#ffd438', '#ff9e1b') +
    gradient('glass', '#e3ffff', '#72e9fc', '#699efc') +
    puff('paint', tint(a, 0.42), a, shade(a, 0.18)) +
    gradient('accent', tint(b, 0.37), b, shade(b, 0.22))
  const { backdrop, foreground } = setting(scene.name, W, s, rand, a, b, scene.seed % 2)
  const left = ['airplane', 'bird', 'fish', 'car'].includes(scene.name) && scene.seed % 2
  // Colored stars are also accents for any additional pencil colors.
  const sparks = times(18, (i) => {
    const angle = (i * Math.PI) / 9
    return glint(
      Math.cos(angle) * (0.35 + rand() * 0.1) * W,
      Math.sin(angle) * (191 + rand() * 74),
      rand() * 15 + 9,
      i % 2 ? white : palette[(i >> 1) % palette.length],
    )
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W * 2)}" height="1200" viewBox="${-W / 2} -300 ${W} 600" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${backdrop}${at(0, 0, left ? -s + ' ' + s : s, character(scene, a, b, trim))}${foreground}${sparks}</svg>`
}
export const artURL = (scene, ratio) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(illustration(scene, ratio))
