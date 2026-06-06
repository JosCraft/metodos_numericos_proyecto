import type {
  IntMethod,
  InterpMethod,
  LinearMethod,
  Matrix3,
  OdeMethod,
  OdePoint,
  PriceRow,
  Product,
  RootIter,
  RootMethod,
  ScenarioAResult,
  ScenarioCResult,
  SplineCoeff,
  Vector3,
} from '../types'

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
export const fmt = (v: number, d = 4) => Number.isFinite(v) ? v.toFixed(d) : 'NaN'

function matrixVector(A: Matrix3, x: Vector3): Vector3 {
  return [
    A[0][0] * x[0] + A[0][1] * x[1] + A[0][2] * x[2],
    A[1][0] * x[0] + A[1][1] * x[1] + A[1][2] * x[2],
    A[2][0] * x[0] + A[2][1] * x[1] + A[2][2] * x[2],
  ]
}

export function solveLinear(
  A: Matrix3,
  b: Vector3,
  method: LinearMethod,
  tol: number,
  maxIter: number,
  omega: number,
): ScenarioAResult {
  const iters: ScenarioAResult['iterations'] = []

  if (method === 'lu') {
    const L: Matrix3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
    const U: Matrix3 = [[...A[0]], [...A[1]], [...A[2]]]

    for (let k = 0; k < 2; k += 1) {
      for (let i = k + 1; i < 3; i += 1) {
        const factor = U[i][k] / U[k][k]
        L[i][k] = factor
        for (let j = k; j < 3; j += 1) U[i][j] -= factor * U[k][j]
      }
    }

    const y: Vector3 = [0, 0, 0]
    y[0] = b[0]
    y[1] = b[1] - L[1][0] * y[0]
    y[2] = b[2] - L[2][0] * y[0] - L[2][1] * y[1]

    const x: Vector3 = [0, 0, 0]
    x[2] = y[2] / U[2][2]
    x[1] = (y[1] - U[1][2] * x[2]) / U[1][1]
    x[0] = (y[0] - U[0][1] * x[1] - U[0][2] * x[2]) / U[0][0]

    iters.push({ iter: 1, x1: x[0], x2: x[1], x3: x[2], error: 0 })
    return {
      iterations: iters,
      solution: x,
      converged: true,
      interpretation: `Distribucion optima estimada: Norte=${fmt(x[0], 2)} u, Centro=${fmt(x[1], 2)} u, Sur=${fmt(x[2], 2)} u.`,
    }
  }

  if (method === 'cg') {
    let x: Vector3 = [0, 0, 0]
    let r: Vector3 = [b[0], b[1], b[2]]
    let p: Vector3 = [...r]
    let rsOld = r[0] * r[0] + r[1] * r[1] + r[2] * r[2]

    for (let k = 1; k <= maxIter; k += 1) {
      const Ap = matrixVector(A, p)
      const pAp = p[0] * Ap[0] + p[1] * Ap[1] + p[2] * Ap[2]
      const alpha = rsOld / pAp
      const xNew: Vector3 = [x[0] + alpha * p[0], x[1] + alpha * p[1], x[2] + alpha * p[2]]
      const rNew: Vector3 = [r[0] - alpha * Ap[0], r[1] - alpha * Ap[1], r[2] - alpha * Ap[2]]
      const rsNew = rNew[0] * rNew[0] + rNew[1] * rNew[1] + rNew[2] * rNew[2]
      const err = Math.sqrt(rsNew)
      iters.push({ iter: k, x1: xNew[0], x2: xNew[1], x3: xNew[2], error: err })

      x = xNew
      r = rNew
      if (err < tol) {
        return {
          iterations: iters,
          solution: x,
          converged: true,
          interpretation: `Convergencia por Gradiente Conjugado: Norte=${fmt(x[0], 2)} u, Centro=${fmt(x[1], 2)} u, Sur=${fmt(x[2], 2)} u.`,
        }
      }

      const beta = rsNew / rsOld
      p = [r[0] + beta * p[0], r[1] + beta * p[1], r[2] + beta * p[2]]
      rsOld = rsNew
    }

    return {
      iterations: iters,
      solution: x,
      converged: false,
      interpretation: 'No se alcanzo convergencia dentro del maximo de iteraciones.',
    }
  }

  let x: Vector3 = [0, 0, 0]
  for (let k = 1; k <= maxIter; k += 1) {
    const old = [...x] as Vector3

    if (method === 'jacobi') {
      x[0] = (b[0] - A[0][1] * old[1] - A[0][2] * old[2]) / A[0][0]
      x[1] = (b[1] - A[1][0] * old[0] - A[1][2] * old[2]) / A[1][1]
      x[2] = (b[2] - A[2][0] * old[0] - A[2][1] * old[1]) / A[2][2]
    }

    if (method === 'gauss-seidel' || method === 'sor') {
      const gs1 = (b[0] - A[0][1] * x[1] - A[0][2] * x[2]) / A[0][0]
      const gs2 = (b[1] - A[1][0] * x[0] - A[1][2] * x[2]) / A[1][1]
      const gs3 = (b[2] - A[2][0] * x[0] - A[2][1] * x[1]) / A[2][2]
      x = method === 'gauss-seidel'
        ? [gs1, gs2, gs3]
        : [
            omega * gs1 + (1 - omega) * old[0],
            omega * gs2 + (1 - omega) * old[1],
            omega * gs3 + (1 - omega) * old[2],
          ]
    }

    const err = Math.max(Math.abs(x[0] - old[0]), Math.abs(x[1] - old[1]), Math.abs(x[2] - old[2]))
    iters.push({ iter: k, x1: x[0], x2: x[1], x3: x[2], error: err })
    if (err < tol) {
      return {
        iterations: iters,
        solution: x,
        converged: true,
        interpretation: `La zona Norte recibira ${fmt(x[0], 2)} u, Centro ${fmt(x[1], 2)} u y Sur ${fmt(x[2], 2)} u en equilibrio de demanda/capacidad.`,
      }
    }
  }

  return {
    iterations: iters,
    solution: x,
    converged: false,
    interpretation: 'No se alcanzo convergencia dentro del maximo de iteraciones.',
  }
}

export function runOde(
  method: OdeMethod,
  R0: number,
  entrada: number,
  consumoBase: number,
  dias: number,
  h: number,
  panic: boolean,
  panicFactor: number,
  panicDay: number,
): OdePoint[] {
  const f = (t: number) => {
    const c = panic && t >= panicDay ? consumoBase * panicFactor : consumoBase
    return entrada - c
  }

  const pts: OdePoint[] = []
  let t = 0
  let R = R0

  while (t <= dias + 1e-9) {
    const dR = f(t)
    pts.push({ t: Number(t.toFixed(4)), R: Number(R.toFixed(6)), dR: Number(dR.toFixed(6)) })
    if (R <= 0) break

    if (method === 'Euler') R += h * f(t)
    else if (method === 'Heun') {
      const k1 = f(t)
      const k2 = f(t + h)
      R += (h * (k1 + k2)) / 2
    } else {
      const k1 = f(t)
      const k2 = f(t + h / 2)
      const k3 = f(t + h / 2)
      const k4 = f(t + h)
      R += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6
    }

    if (R < 0) R = 0
    t += h
  }

  return pts
}

export function lagrangeEval(x: number, xs: number[], ys: number[]) {
  let sum = 0
  for (let i = 0; i < xs.length; i += 1) {
    let term = ys[i]
    for (let j = 0; j < xs.length; j += 1) if (i !== j) term *= (x - xs[j]) / (xs[i] - xs[j])
    sum += term
  }
  return sum
}

export function dividedDiffTable(xs: number[], ys: number[]) {
  const n = xs.length
  const table: number[][] = Array.from({ length: n }, () => Array(n).fill(0))
  for (let i = 0; i < n; i += 1) table[i][0] = ys[i]
  for (let j = 1; j < n; j += 1) for (let i = 0; i < n - j; i += 1) table[i][j] = (table[i + 1][j - 1] - table[i][j - 1]) / (xs[i + j] - xs[i])
  return table
}

export function newtonEval(x: number, xs: number[], dd: number[][]) {
  let result = dd[0][0]
  let mult = 1
  for (let i = 1; i < xs.length; i += 1) {
    mult *= x - xs[i - 1]
    result += dd[0][i] * mult
  }
  return result
}

export function splineNatural(xs: number[], ys: number[]) {
  const n = xs.length
  const a = [...ys]
  const b = Array(n - 1).fill(0)
  const c = Array(n).fill(0)
  const d = Array(n - 1).fill(0)
  const h = Array(n - 1).fill(0)

  for (let i = 0; i < n - 1; i += 1) h[i] = xs[i + 1] - xs[i]

  const alpha = Array(n).fill(0)
  for (let i = 1; i < n - 1; i += 1) alpha[i] = (3 / h[i]) * (a[i + 1] - a[i]) - (3 / h[i - 1]) * (a[i] - a[i - 1])

  const l = Array(n).fill(0)
  const mu = Array(n).fill(0)
  const z = Array(n).fill(0)
  l[0] = 1

  for (let i = 1; i < n - 1; i += 1) {
    l[i] = 2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1]
    mu[i] = h[i] / l[i]
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i]
  }

  l[n - 1] = 1

  for (let j = n - 2; j >= 0; j -= 1) {
    c[j] = z[j] - mu[j] * c[j + 1]
    b[j] = (a[j + 1] - a[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3
    d[j] = (c[j + 1] - c[j]) / (3 * h[j])
  }

  const coeffs: SplineCoeff[] = []
  for (let i = 0; i < n - 1; i += 1) coeffs.push({ i, a: a[i], b: b[i], c: c[i], d: d[i], x0: xs[i], x1: xs[i + 1] })

  const evalSpline = (x: number) => {
    let idx = coeffs.length - 1
    for (let i = 0; i < coeffs.length; i += 1) if (x >= coeffs[i].x0 && x <= coeffs[i].x1) { idx = i; break }
    const seg = coeffs[idx]
    const dx = x - seg.x0
    return seg.a + seg.b * dx + seg.c * dx * dx + seg.d * dx * dx * dx
  }

  return { coeffs, evalSpline }
}

export function interpolateSeries(
  method: InterpMethod,
  xs: number[],
  ys: number[],
  estimateDay: number,
): ScenarioCResult {
  const dd = dividedDiffTable(xs, ys)
  const spl = splineNatural(xs, ys)

  const buildCurve = (fn: (x: number) => number) =>
    Array.from({ length: 200 }, (_, i) => {
      const day = 1 + (29 * i) / 199
      return { day, value: fn(day) }
    })

  const lagCurve = buildCurve((x) => lagrangeEval(x, xs, ys))
  const newCurve = buildCurve((x) => newtonEval(x, xs, dd))
  const splCurve = buildCurve((x) => spl.evalSpline(x))

  const estimate = method === 'Lagrange'
    ? lagrangeEval(estimateDay, xs, ys)
    : method === 'Newton'
      ? newtonEval(estimateDay, xs, dd)
      : spl.evalSpline(estimateDay)

  return {
    estimate,
    lagrangeCurve: lagCurve,
    newtonCurve: newCurve,
    splineCurve: splCurve,
    ddTable: dd,
    splineCoeffs: spl.coeffs,
  }
}

export function trapecio(f: (x: number) => number, a: number, b: number, n: number) {
  const h = (b - a) / n
  let s = f(a) + f(b)
  for (let i = 1; i < n; i += 1) s += 2 * f(a + i * h)
  return (h / 2) * s
}

export function simpson13(f: (x: number) => number, a: number, b: number, n: number) {
  const nn = n % 2 === 0 ? n : n + 1
  const h = (b - a) / nn
  let s = f(a) + f(b)
  for (let i = 1; i < nn; i += 1) s += (i % 2 === 0 ? 2 : 4) * f(a + i * h)
  return (h / 3) * s
}

export function simpson38(f: (x: number) => number, a: number, b: number, n: number) {
  const nn = n % 3 === 0 ? n : n + (3 - (n % 3))
  const h = (b - a) / nn
  let s = f(a) + f(b)
  for (let i = 1; i < nn; i += 1) s += (i % 3 === 0 ? 2 : 3) * f(a + i * h)
  return ((3 * h) / 8) * s
}

export function createPriceInterpolator(priceRows: PriceRow[]) {
  const xs = priceRows.map((r) => r.day)
  const ysP = priceRows.map((r) => r.Papa)
  const ysA = priceRows.map((r) => r.Arroz)
  const ysO = priceRows.map((r) => r.Aceite)
  const spP = splineNatural(xs, ysP).evalSpline
  const spA = splineNatural(xs, ysA).evalSpline
  const spO = splineNatural(xs, ysO).evalSpline

  return (day: number, p: Product) => {
    const d = clamp(day, 1, 30)
    if (p === 'Papa') return spP(d)
    if (p === 'Arroz') return spA(d)
    return spO(d)
  }
}

export function evalExpr(expr: string, x: number) {
  const normalized = expr.replaceAll('^', '**')
  return Number(new Function('x', `return ${normalized}`)(x))
}

function derivative(f: (x: number) => number, x: number) {
  const h = 1e-7
  return (f(x + h) - f(x - h)) / (2 * h)
}

export function rootSolve(
  f: (x: number) => number,
  method: RootMethod,
  tol: number,
  maxIter: number,
  a: number,
  b: number,
  x0: number,
  x1: number,
): { root: number; iters: RootIter[]; converged: boolean } {
  const iters: RootIter[] = []

  if (method === 'Biseccion') {
    let left = a
    let right = b
    let prev = (left + right) / 2

    for (let k = 1; k <= maxIter; k += 1) {
      const c = (left + right) / 2
      const fc = f(c)
      const err = Math.abs(c - prev)
      iters.push({ iter: k, x: c, fx: fc, error: err })
      if (Math.abs(fc) < tol || (right - left) / 2 < tol) return { root: c, iters, converged: true }
      if (f(left) * fc < 0) right = c
      else left = c
      prev = c
    }

    return { root: (left + right) / 2, iters, converged: false }
  }

  if (method === 'Newton-Raphson') {
    let x = x0
    for (let k = 1; k <= maxIter; k += 1) {
      const fx = f(x)
      const dfx = derivative(f, x)
      if (Math.abs(dfx) < 1e-12) return { root: x, iters, converged: false }
      const xNew = x - fx / dfx
      const err = Math.abs(xNew - x)
      iters.push({ iter: k, x: xNew, fx: f(xNew), error: err })
      if (err < tol || Math.abs(f(xNew)) < tol) return { root: xNew, iters, converged: true }
      x = xNew
    }
    return { root: x, iters, converged: false }
  }

  let prev = x0
  let curr = x1
  for (let k = 1; k <= maxIter; k += 1) {
    const fPrev = f(prev)
    const fCurr = f(curr)
    const den = fCurr - fPrev
    if (Math.abs(den) < 1e-12) return { root: curr, iters, converged: false }
    const next = curr - (fCurr * (curr - prev)) / den
    const err = Math.abs(next - curr)
    iters.push({ iter: k, x: next, fx: f(next), error: err })
    if (err < tol || Math.abs(f(next)) < tol) return { root: next, iters, converged: true }
    prev = curr
    curr = next
  }

  return { root: curr, iters, converged: false }
}

export function estimatedOrder(xs: number[]) {
  if (xs.length < 4) return null
  const n = xs.length
  const a = Math.abs(xs[n - 1] - xs[n - 2])
  const b = Math.abs(xs[n - 2] - xs[n - 3])
  const c = Math.abs(xs[n - 3] - xs[n - 4])
  if (a < 1e-15 || b < 1e-15 || c < 1e-15) return null
  return Math.log(a / b) / Math.log(b / c)
}

export function integrateMethodValue(method: IntMethod, f: (x: number) => number, a: number, b: number, n: number) {
  if (method === 'Trapecio') return trapecio(f, a, b, n)
  if (method === 'Simpson 1/3') return simpson13(f, a, b, n)
  return simpson38(f, a, b, n)
}
