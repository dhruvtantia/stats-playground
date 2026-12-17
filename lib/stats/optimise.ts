// Gradient-based optimisers on two-dimensional loss surfaces (PROJECT.md 4.8, decision D89).
// Three surfaces: a least-squares bowl (the mean squared error of a straight line fitted to five points, as a
// function of intercept and slope), the Rosenbrock valley, and a saddle with two minima. Three optimisers, each
// written as in PyTorch's documentation: gradient descent, heavy-ball momentum (v = beta v + g, step = lr v) and
// Adam with bias correction. Everything is deterministic: no random numbers.

export type SurfaceId = 'bowl' | 'rosenbrock' | 'saddle'
export const SURFACE_IDS: readonly SurfaceId[] = ['bowl', 'rosenbrock', 'saddle']

export interface Surface {
  id: SurfaceId
  loss: (x: number, y: number) => number
  /** The exact gradient [d loss / dx, d loss / dy]. */
  gradient: (x: number, y: number) => [number, number]
  /** The minimum the tool measures distances to (the saddle has two; this is the upper one, y = 1). */
  minimum: readonly [number, number]
  /** The smallest value of the loss. */
  minLoss: number
  /** Where every optimiser starts. */
  start: readonly [number, number]
  /** The part of the plane the tool shows. */
  xDomain: readonly [number, number]
  yDomain: readonly [number, number]
}

/** The bowl's data: five points (x, y). The least-squares line through them is y = 1 + 0.5 x. */
export const BOWL_X = [0, 1, 2, 3, 4] as const
export const BOWL_Y = [1.2, 1.3, 1.8, 2.7, 3] as const

const bowl: Surface = (() => {
  const n = BOWL_X.length
  return {
    id: 'bowl',
    // Mean squared error over 2: L(a, b) = (1 / 2n) sum (y_i - a - b x_i)^2.
    loss: (a, b) => {
      let s = 0
      for (let i = 0; i < n; i++) s += (BOWL_Y[i] - a - b * BOWL_X[i]) ** 2
      return s / (2 * n)
    },
    gradient: (a, b) => {
      let ga = 0
      let gb = 0
      for (let i = 0; i < n; i++) {
        const r = BOWL_Y[i] - a - b * BOWL_X[i]
        ga -= r
        gb -= r * BOWL_X[i]
      }
      return [ga / n, gb / n]
    },
    minimum: [1, 0.5],
    minLoss: 0.016,
    start: [-1.5, -0.5],
    xDomain: [-2, 4],
    yDomain: [-1, 2],
  }
})()

/** Rosenbrock's valley: (1 - x)^2 + 100 (y - x^2)^2, minimum 0 at (1, 1). */
export const ROSENBROCK_B = 100

const rosenbrock: Surface = {
  id: 'rosenbrock',
  loss: (x, y) => (1 - x) ** 2 + ROSENBROCK_B * (y - x * x) ** 2,
  gradient: (x, y) => [-2 * (1 - x) - 4 * ROSENBROCK_B * x * (y - x * x), 2 * ROSENBROCK_B * (y - x * x)],
  minimum: [1, 1],
  minLoss: 0,
  start: [-1.2, 1],
  xDomain: [-2, 2],
  yDomain: [-1, 3],
}

/** Saddle: x^2 / 2 + y^4 / 4 - y^2 / 2. A saddle point at (0, 0), minima -1/4 at (0, 1) and (0, -1). */
const saddle: Surface = {
  id: 'saddle',
  loss: (x, y) => (x * x) / 2 + (y * y * y * y) / 4 - (y * y) / 2,
  gradient: (x, y) => [x, y * y * y - y],
  minimum: [0, 1],
  minLoss: -0.25,
  start: [-2.5, 0.001],
  xDomain: [-3, 3],
  yDomain: [-2, 2],
}

export const SURFACES: Readonly<Record<SurfaceId, Surface>> = { bowl, rosenbrock, saddle }

export type OptimiserId = 'gd' | 'momentum' | 'adam'
export const OPTIMISER_IDS: readonly OptimiserId[] = ['gd', 'momentum', 'adam']

export const MOMENTUM_BETA = 0.9
export const ADAM_BETA1 = 0.9
export const ADAM_BETA2 = 0.999
export const ADAM_EPS = 1e-8
/** A run has diverged once the loss is not finite or a coordinate is larger than this in size. */
export const DIVERGE_LIMIT = 1e3

/** An optimiser's state between steps: the point, the step count t, and its running averages (unused ones stay 0). */
export interface OptState {
  x: number
  y: number
  t: number
  /** Momentum: velocity. Adam: first-moment average. */
  mx: number
  my: number
  /** Adam: second-moment average. */
  vx: number
  vy: number
}

export function initialState(start: readonly [number, number]): OptState {
  return { x: start[0], y: start[1], t: 0, mx: 0, my: 0, vx: 0, vy: 0 }
}

function checkRate(lr: number): void {
  if (!(Number.isFinite(lr) && lr > 0)) throw new RangeError(`learning rate must be finite and > 0, got ${lr}`)
}

/** One step of the optimiser from state s with learning rate lr on the surface. */
export function optStep(surface: Surface, id: OptimiserId, lr: number, s: OptState): OptState {
  checkRate(lr)
  const [gx, gy] = surface.gradient(s.x, s.y)
  const t = s.t + 1
  switch (id) {
    case 'gd':
      return { ...s, t, x: s.x - lr * gx, y: s.y - lr * gy }
    case 'momentum': {
      const mx = MOMENTUM_BETA * s.mx + gx
      const my = MOMENTUM_BETA * s.my + gy
      return { ...s, t, mx, my, x: s.x - lr * mx, y: s.y - lr * my }
    }
    case 'adam': {
      const mx = ADAM_BETA1 * s.mx + (1 - ADAM_BETA1) * gx
      const my = ADAM_BETA1 * s.my + (1 - ADAM_BETA1) * gy
      const vx = ADAM_BETA2 * s.vx + (1 - ADAM_BETA2) * gx * gx
      const vy = ADAM_BETA2 * s.vy + (1 - ADAM_BETA2) * gy * gy
      const c1 = 1 - ADAM_BETA1 ** t
      const c2 = 1 - ADAM_BETA2 ** t
      return {
        x: s.x - (lr * (mx / c1)) / (Math.sqrt(vx / c2) + ADAM_EPS),
        y: s.y - (lr * (my / c1)) / (Math.sqrt(vy / c2) + ADAM_EPS),
        t,
        mx,
        my,
        vx,
        vy,
      }
    }
  }
}

export interface Path {
  /** Points 0..steps: xs[0], ys[0] is the start. */
  xs: Float64Array
  ys: Float64Array
  /** The loss at each point. */
  losses: Float64Array
  /** Steps taken: maxSteps, or fewer when the run diverged. */
  steps: number
  /** The step at which the run diverged (its point is the last one kept), or null. */
  divergedAt: number | null
}

/** Runs the optimiser for up to maxSteps steps from start, stopping at the first step that diverges. */
export function optimise(surface: Surface, id: OptimiserId, lr: number, maxSteps: number, start: readonly [number, number] = surface.start): Path {
  checkRate(lr)
  if (!Number.isInteger(maxSteps) || maxSteps < 0) throw new RangeError(`maxSteps must be an integer >= 0, got ${maxSteps}`)
  const xs = new Float64Array(maxSteps + 1)
  const ys = new Float64Array(maxSteps + 1)
  const losses = new Float64Array(maxSteps + 1)
  let s = initialState(start)
  xs[0] = s.x
  ys[0] = s.y
  losses[0] = surface.loss(s.x, s.y)
  for (let k = 1; k <= maxSteps; k++) {
    s = optStep(surface, id, lr, s)
    xs[k] = s.x
    ys[k] = s.y
    losses[k] = surface.loss(s.x, s.y)
    if (!Number.isFinite(losses[k]) || !(Math.abs(s.x) <= DIVERGE_LIMIT) || !(Math.abs(s.y) <= DIVERGE_LIMIT)) {
      return { xs: xs.slice(0, k + 1), ys: ys.slice(0, k + 1), losses: losses.slice(0, k + 1), steps: k, divergedAt: k }
    }
  }
  return { xs, ys, losses, steps: maxSteps, divergedAt: null }
}
