// Marching squares (F2, decision D74). Grid values row by row from the bottom: value(i, j) = values[j * nx + i] at
// x_i = x0 + i (x1 - x0) / (nx - 1), y_j = y0 + j (y1 - y0) / (ny - 1). A corner is "above" when value >= level.
// Saddles (cases 5 and 10) are split by the mean of the four corners.

export interface Grid {
  values: Float64Array
  nx: number
  ny: number
  xDomain: readonly [number, number]
  yDomain: readonly [number, number]
}

/** Samples f on an nx by ny grid over the domains (nx, ny >= 2). */
export function sampleGrid(
  f: (x: number, y: number) => number,
  xDomain: readonly [number, number],
  yDomain: readonly [number, number],
  nx: number,
  ny: number,
): Grid {
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx < 2 || ny < 2) throw new RangeError(`nx and ny must be integers >= 2, got ${nx}, ${ny}`)
  const values = new Float64Array(nx * ny)
  for (let j = 0; j < ny; j++) {
    const y = yDomain[0] + ((yDomain[1] - yDomain[0]) * j) / (ny - 1)
    for (let i = 0; i < nx; i++) values[j * nx + i] = f(xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / (nx - 1), y)
  }
  return { values, nx, ny, xDomain, yDomain }
}

/** count levels evenly spaced strictly inside (min, max): min + k (max - min) / (count + 1), k = 1..count. */
export function contourLevels(min: number, max: number, count: number): number[] {
  if (!(Number.isFinite(min) && Number.isFinite(max) && min < max)) throw new RangeError(`need finite min < max, got ${min}, ${max}`)
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`count must be an integer >= 1, got ${count}`)
  return Array.from({ length: count }, (_, k) => min + ((k + 1) * (max - min)) / (count + 1))
}

/** Line segments of the level set {value = level}, flat [xa, ya, xb, yb, ...] in data coordinates. */
export function contourSegments(grid: Grid, level: number): number[] {
  const { values, nx, ny, xDomain, yDomain } = grid
  if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx < 2 || ny < 2) throw new RangeError(`nx and ny must be integers >= 2, got ${nx}, ${ny}`)
  if (values.length !== nx * ny) throw new RangeError(`values has ${values.length} entries, expected ${nx * ny}`)
  const dx = (xDomain[1] - xDomain[0]) / (nx - 1)
  const dy = (yDomain[1] - yDomain[0]) / (ny - 1)
  const out: number[] = []
  const t = (a: number, b: number) => (level - a) / (b - a)
  const X = (k: number) => xDomain[0] + k * dx
  const Y = (k: number) => yDomain[0] + k * dy
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const v00 = values[j * nx + i]
      const v10 = values[j * nx + i + 1]
      const v11 = values[(j + 1) * nx + i + 1]
      const v01 = values[(j + 1) * nx + i]
      const c = (v00 >= level ? 1 : 0) | (v10 >= level ? 2 : 0) | (v11 >= level ? 4 : 0) | (v01 >= level ? 8 : 0)
      if (c === 0 || c === 15) continue
      // Edge crossing points: B bottom, R right, T top, L left. Corners come from X(k) and Y(k) so that two cells
      // sharing an edge compute the same point bit for bit.
      const B = () => [X(i) + t(v00, v10) * dx, Y(j)]
      const R = () => [X(i + 1), Y(j) + t(v10, v11) * dy]
      const T = () => [X(i) + t(v01, v11) * dx, Y(j + 1)]
      const L = () => [X(i), Y(j) + t(v00, v01) * dy]
      const seg = (p: number[], q: number[]) => out.push(p[0], p[1], q[0], q[1])
      switch (c) {
        case 1: case 14: seg(L(), B()); break
        case 2: case 13: seg(B(), R()); break
        case 3: case 12: seg(L(), R()); break
        case 4: case 11: seg(R(), T()); break
        case 6: case 9: seg(B(), T()); break
        case 7: case 8: seg(L(), T()); break
        case 5:
          if ((v00 + v10 + v11 + v01) / 4 >= level) { seg(B(), R()); seg(L(), T()) } else { seg(L(), B()); seg(R(), T()) }
          break
        case 10:
          if ((v00 + v10 + v11 + v01) / 4 >= level) { seg(L(), B()); seg(R(), T()) } else { seg(B(), R()); seg(L(), T()) }
          break
      }
    }
  }
  return out
}
