import { expect, it } from 'vitest'
import { SPRINGS, stepSpring } from '../upstream/engine'

it.each([30, 60, 120])('按压后回弹到原位（%i Hz）', rate => {
  const spring = { x: 0, v: 0 }
  for (let frame = 0; frame < rate; frame++) stepSpring(spring, 1, SPRINGS.press, 1 / rate)
  expect(spring.x).toBeCloseTo(1, 2)
  for (let frame = 0; frame < rate; frame++) stepSpring(spring, 0, SPRINGS.press, 1 / rate)
  expect(spring.x).toBeCloseTo(0, 2)
})
