export type Matrix3 = [[number, number, number], [number, number, number], [number, number, number]]
export type Vector3 = [number, number, number]

export type LinearMethod = 'jacobi' | 'gauss-seidel' | 'sor' | 'lu' | 'cg'
export type OdeMethod = 'Euler' | 'Heun' | 'RK4'
export type InterpMethod = 'Lagrange' | 'Newton' | 'Splines'
export type IntMethod = 'Trapecio' | 'Simpson 1/3' | 'Simpson 3/8'
export type RootMethod = 'Biseccion' | 'Newton-Raphson' | 'Secante'
export type Product = 'Papa' | 'Arroz' | 'Aceite'
export type SubProblem = 'gasto_vs_salario' | 'reposicion_critica' | 'descontento'

export type IterRowA = { iter: number; x1: number; x2: number; x3: number; error: number }
export type OdePoint = { t: number; R: number; dR: number }
export type PriceRow = { day: number; Papa: number; Arroz: number; Aceite: number }
export type RootIter = { iter: number; x: number; fx: number; error: number }

export type ScenarioAResult = {
  iterations: IterRowA[]
  solution: Vector3
  converged: boolean
  interpretation: string
}

export type SplineCoeff = {
  i: number
  a: number
  b: number
  c: number
  d: number
  x0: number
  x1: number
}

export type ScenarioCResult = {
  estimate: number
  lagrangeCurve: Array<{ day: number; value: number }>
  newtonCurve: Array<{ day: number; value: number }>
  splineCurve: Array<{ day: number; value: number }>
  ddTable: number[][]
  splineCoeffs: SplineCoeff[]
}

export type ScenarioDResult = {
  real: number
  hypothetical: number
  loss: number
  salaryPct: number
  compare: Array<{ metodo: string; valor: number; error: number }>
  areaData: Array<{ day: number; gasto: number }>
  bars: Array<{ producto: Product; aporte: number }>
}

export type ScenarioEResult = {
  root: number
  iterations: RootIter[]
  converged: boolean
  order: number | null
  functionData: Array<{ x: number; y: number }>
  speeds: Array<{ metodo: RootMethod; iteraciones: number }>
  interpretation: string
}

export type ConclusionSummary = {
  fastestA: number | null
  depletionB: number | null
  topProduct: Product | null
  powerLoss: number | null
  thresholdE: number | null
}
