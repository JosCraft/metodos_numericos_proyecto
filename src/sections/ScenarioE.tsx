import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Target } from 'lucide-react'
import { sectionAnimation } from '../lib/constants'
import { createPriceInterpolator, estimatedOrder, evalExpr, fmt, rootSolve, simpson13 } from '../lib/math'
import type { PriceRow, RootMethod, ScenarioEResult, SubProblem } from '../types'

type Props = {
  priceRows: PriceRow[]
  onSummary: (thresholdDay: number | null) => void
}

function ScenarioE({ priceRows, onSummary }: Props) {
  const [salary, setSalary] = useState(2500)
  const [qtyPapa, setQtyPapa] = useState(0.5)
  const [qtyArroz, setQtyArroz] = useState(0.3)
  const [qtyAceite, setQtyAceite] = useState(0.1)
  const [reservaInicial, setReservaInicial] = useState(10000)
  const [consumoDiario, setConsumoDiario] = useState(800)

  const [subProblem, setSubProblem] = useState<SubProblem>('gasto_vs_salario')
  const [methodE, setMethodE] = useState<RootMethod>('Biseccion')
  const [aE, setAE] = useState(0)
  const [bE, setBE] = useState(30)
  const [x0E, setX0E] = useState(3)
  const [x1E, setX1E] = useState(5)
  const [tolE, setTolE] = useState(1e-8)
  const [iterE, setIterE] = useState(50)
  const [exprE, setExprE] = useState('x^3 - 2*x - 5')
  const [resE, setResE] = useState<ScenarioEResult | null>(null)
  const [loadingE, setLoadingE] = useState(false)

  const smoothPrice = useMemo(() => createPriceInterpolator(priceRows), [priceRows])

  const accumulatedSpend = (t: number) => {
    const f = (x: number) => {
      const day = Math.max(1, Math.min(30, x))
      return qtyPapa * smoothPrice(day, 'Papa') + qtyArroz * smoothPrice(day, 'Arroz') + qtyAceite * smoothPrice(day, 'Aceite')
    }
    if (t <= 1) return f(1) * t
    return simpson13(f, 1, Math.max(1, Math.min(30, t)), 60)
  }

  const getFunction = () => {
    if (subProblem === 'gasto_vs_salario') return (x: number) => accumulatedSpend(x) - salary
    if (subProblem === 'reposicion_critica') return (r: number) => consumoDiario - r * reservaInicial
    return (x: number) => evalExpr(exprE, x)
  }

  const onSolve = async () => {
    setLoadingE(true)
    await new Promise((r) => setTimeout(r, 220))

    const f = getFunction()
    const runMain = rootSolve(f, methodE, tolE, iterE, aE, bE, x0E, x1E)
    const speeds = (['Biseccion', 'Newton-Raphson', 'Secante'] as RootMethod[]).map((m) => ({ metodo: m, iteraciones: rootSolve(f, m, tolE, iterE, aE, bE, x0E, x1E).iters.length }))

    const center = runMain.root
    const minX = subProblem === 'gasto_vs_salario' ? 0 : center - 8
    const maxX = subProblem === 'gasto_vs_salario' ? 30 : center + 8
    const functionData = Array.from({ length: 220 }, (_, i) => {
      const x = minX + ((maxX - minX) * i) / 219
      return { x, y: f(x) }
    })

    let interpretation = `Para la funcion personalizada, la raiz aproximada es x* = ${fmt(runMain.root, 6)}.`
    if (subProblem === 'gasto_vs_salario') interpretation = `El gasto familiar supera el salario alrededor del dia ${fmt(runMain.root, 2)} del mes.`
    if (subProblem === 'reposicion_critica') interpretation = `La tasa critica de reposicion es r* = ${fmt(runMain.root, 6)}.`

    const out: ScenarioEResult = {
      root: runMain.root,
      iterations: runMain.iters,
      converged: runMain.converged,
      order: estimatedOrder(runMain.iters.map((x) => x.x)),
      functionData,
      speeds,
      interpretation,
    }

    setResE(out)
    onSummary(subProblem === 'gasto_vs_salario' ? out.root : null)
    setLoadingE(false)
  }

  return (
    <div className="scenario-page">
      <header className="page-header ph-e">
        <div className="ph-icon ph-icon-e">
          <Target size={28} />
        </div>
        <div className="ph-body">
          <h1>Escenario E · Búsqueda de Raíces y Umbrales Sociales</h1>
          <p>
            Identificación de puntos críticos y de quiebre en los modelos matemáticos de gasto, reposición e índices de descontento.
            Encuentra raíces exactas aplicando los métodos numéricos de Bisección, Newton-Raphson y la Secante.
          </p>
        </div>
      </header>

      <div className="grid grid-2">
        <div className="card expressive-card">
          <div className="form-grid">
            <label>Sub-problema
              <select value={subProblem} onChange={(e) => setSubProblem(e.target.value as SubProblem)}>
                <option value="gasto_vs_salario">Umbral gasto vs ingreso</option>
                <option value="reposicion_critica">Tasa critica de reposicion</option>
                <option value="descontento">Umbral de descontento social</option>
              </select>
            </label>

            {subProblem === 'gasto_vs_salario' && (
              <>
                <label>Salario<input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} /></label>
                <label>Papa kg/dia<input type="number" step="0.1" value={qtyPapa} onChange={(e) => setQtyPapa(Number(e.target.value))} /></label>
                <label>Arroz kg/dia<input type="number" step="0.1" value={qtyArroz} onChange={(e) => setQtyArroz(Number(e.target.value))} /></label>
                <label>Aceite L/dia<input type="number" step="0.1" value={qtyAceite} onChange={(e) => setQtyAceite(Number(e.target.value))} /></label>
              </>
            )}

            {subProblem === 'reposicion_critica' && (
              <>
                <label>Reserva inicial<input type="number" value={reservaInicial} onChange={(e) => setReservaInicial(Number(e.target.value))} /></label>
                <label>Consumo diario<input type="number" value={consumoDiario} onChange={(e) => setConsumoDiario(Number(e.target.value))} /></label>
              </>
            )}

            {subProblem === 'descontento' && <label>f(x)<input type="text" value={exprE} onChange={(e) => setExprE(e.target.value)} /></label>}

            <label>Metodo
              <select value={methodE} onChange={(e) => setMethodE(e.target.value as RootMethod)}>
                <option>Biseccion</option><option>Newton-Raphson</option><option>Secante</option>
              </select>
            </label>
            <label>a<input type="number" value={aE} onChange={(e) => setAE(Number(e.target.value))} /></label>
            <label>b<input type="number" value={bE} onChange={(e) => setBE(Number(e.target.value))} /></label>
            <label>x0<input type="number" value={x0E} onChange={(e) => setX0E(Number(e.target.value))} /></label>
            <label>x1<input type="number" value={x1E} onChange={(e) => setX1E(Number(e.target.value))} /></label>
            <label>Tolerancia<input type="number" step="0.000000001" value={tolE} onChange={(e) => setTolE(Number(e.target.value))} /></label>
            <label>Max iter<input type="number" value={iterE} onChange={(e) => setIterE(Number(e.target.value))} /></label>
          </div>
          <div className="actions">
            <button onClick={onSolve} disabled={loadingE}>{loadingE ? 'Buscando raiz...' : 'Encontrar umbral critico'}</button>
            <button className="ghost" onClick={() => { setResE(null); onSummary(null) }}>Limpiar resultados</button>
          </div>
        </div>

        <div className="card expressive-card">
          {resE ? (
            <>
              <p className="pill">Raiz encontrada: {fmt(resE.root, 8)}</p>
              <p>{resE.interpretation}</p>
              <p>Orden de convergencia estimado: {resE.order ? fmt(resE.order, 4) : 'No disponible'}</p>
            </>
          ) : <p>Resuelve para observar grafico y convergencia.</p>}
        </div>
      </div>

      {resE && (
        <motion.div className="grid grid-2" initial="hidden" animate="show" variants={sectionAnimation}>
          <div className="card expressive-card">
            <h3>Gráfico de f(x)</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={resE.functionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="y" stroke="#C800DF" strokeWidth={2} dot={false} />
                  <ReferenceLine x={resE.root} stroke="#E60076" strokeWidth={2} label="Raíz" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card expressive-card">
            <h3>Iteraciones</h3>
            <div className="table-scroll mini">
              <table>
                <thead><tr><th>Iter</th><th>x</th><th>f(x)</th><th>Error</th></tr></thead>
                <tbody>{resE.iterations.map((it) => <tr key={it.iter}><td>{it.iter}</td><td>{fmt(it.x, 8)}</td><td>{fmt(it.fx, 8)}</td><td>{fmt(it.error, 8)}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ScenarioE
