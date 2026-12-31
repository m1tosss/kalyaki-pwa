import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { illustration, titles } from '../public/art.js'
import { shapes, classify, imagine } from '../public/recognize.js'

const weights = new Float32Array(
  (await readFile(new URL('../public/assets/sketches.bin', import.meta.url))).buffer,
)
assert.deepEqual(shapes, Object.keys(titles))
assert.equal(shapes.length, 24)
assert.equal(weights.length, 21812)
const result = classify(new Float32Array(24 * 24), weights)
assert.ok(Number.isFinite(result.confidence))
for (const name of shapes) {
  for (const ratio of [0.56, 1.6, 2.4]) {
    const scene = { name, seed: 1234, inks: [1, 4, 0], top: 1, bottom: 4 }
    const svg = illustration(scene, ratio)
    assert.equal(svg, illustration(scene, ratio))
    assert.ok(!/undefined|NaN|Infinity/.test(svg), name)
    assert.ok(svg.includes('#ff902a') && svg.includes('#249cff'), name)
  }
}
for (const ratio of [0.33, 1, 3]) {
  for (let i = 0; i < 8; i++) {
    const recent = []
    for (let n = 0; n < 20; n++) {
      const name = imagine(ratio, i, recent, n)
      assert.ok(shapes.includes(name))
      assert.ok(!recent.slice(0, 5).includes(name))
      recent.unshift(name)
    }
  }
}
console.log('24 illustrations, palettes, model and recent-picture filtering OK')
