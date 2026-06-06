import { useState } from 'react'
import { motion } from 'framer-motion'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { sectionAnimation } from '../lib/constants'
import { fmt, interpolateSeries } from '../lib/math'
import type { InterpMethod, PriceRow, Product, ScenarioCResult } from '../types'

type Props = {
  priceRows: PriceRow[]
  onChangePrices: (rows: PriceRow[]) => void
  onSummary: (top: Product | null) => void
}

function ScenarioC({ priceRows, onChangePrices, onSummary }: Props) {
  const [product, setProduct] = useState<Product>('Papa')
  const [methodC, setMethodC] = useState<InterpMethod>('Splines')
  const [estimateDay, setEstimateDay] = useState(18)
  const [resC, setResC] = useState<ScenarioCResult | null>(null)
  const [loadingC, setLoadingC] = useState(false)

  const onInterpC = async () => {
    setLoadingC(true)
    await new Promise((r) => setTimeout(r, 220))

    const xs = priceRows.map((r) => r.day)
    const ys = priceRows.map((r) => r[product])
    const out = interpolateSeries(methodC, xs, ys, estimateDay)
    setResC(out)

    const inflationByProduct = (['Papa', 'Arroz', 'Aceite'] as Product[])
      .map((p) => ({ p, gain: priceRows[priceRows.length - 1][p] - priceRows[0][p] }))
      .sort((a, b) => b.gain - a.gain)
    onSummary(inflationByProduct[0]?.p ?? null)

    setLoadingC(false)
  }

  return (
    <div className="scenario-page">
      <header className="page-header ph-c">
        <div className="ph-icon ph-icon-c">
          <TrendingUp size={28} />
        </div>
        <div className="ph-body">
          <h1>Escenario C · Interpolación de Precios de Alimentos</h1>
          <p>
            Análisis de las tendencias de precios históricos y estimación de valores intermedios en la canasta familiar básica (Papa, Arroz, Aceite).
            Compara la precisión y comportamiento de los polinomios de Lagrange, diferencias divididas de Newton y Splines Cúbicos.
          </p>
        </div>
      </header>

      <div className="card expressive-card">
        <h3>Datos editables</h3>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Dia</th><th>Papa (Bs)</th><th>Arroz (Bs)</th><th>Aceite (Bs)</th></tr></thead>
            <tbody>
              {priceRows.map((r, i) => (
                <tr key={r.day}>
                  <td>{r.day}</td>
                  <td><input type="number" value={r.Papa} onChange={(e) => onChangePrices(priceRows.map((x, idx) => idx === i ? { ...x, Papa: Number(e.target.value) } : x))} /></td>
                  <td><input type="number" value={r.Arroz} onChange={(e) => onChangePrices(priceRows.map((x, idx) => idx === i ? { ...x, Arroz: Number(e.target.value) } : x))} /></td>
                  <td><input type="number" value={r.Aceite} onChange={(e) => onChangePrices(priceRows.map((x, idx) => idx === i ? { ...x, Aceite: Number(e.target.value) } : x))} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="form-grid">
          <label>Producto
            <select value={product} onChange={(e) => setProduct(e.target.value as Product)}>
              <option>Papa</option><option>Arroz</option><option>Aceite</option>
            </select>
          </label>
          <label>Metodo
            <select value={methodC} onChange={(e) => setMethodC(e.target.value as InterpMethod)}>
              <option>Lagrange</option><option>Newton</option><option>Splines</option>
            </select>
          </label>
          <label>Estimar precio en dia X<input type="number" value={estimateDay} onChange={(e) => setEstimateDay(Number(e.target.value))} /></label>
        </div>

        <div className="actions">
          <button onClick={onInterpC} disabled={loadingC}>{loadingC ? 'Interpolando...' : 'Interpolar'}</button>
          <button className="ghost" onClick={() => { setResC(null); onSummary(null) }}>Limpiar resultados</button>
        </div>
      </div>

      {resC && (
        <motion.div className="grid grid-2" initial="hidden" animate="show" variants={sectionAnimation}>
          <div className="card expressive-card">
             <h3>Curvas y puntos</h3>
             <p>Precio estimado en dia {estimateDay}: <strong>{fmt(resC.estimate, 3)} Bs</strong></p>
             <div className="chart-wrap">
               <ResponsiveContainer width="100%" height={300}>
                 <LineChart data={resC.lagrangeCurve.map((p, i) => ({ day: p.day, Lagrange: p.value, Newton: resC.newtonCurve[i].value, Splines: resC.splineCurve[i].value }))}>
                   <CartesianGrid strokeDasharray="3 3" />
                   <XAxis dataKey="day" />
                   <YAxis />
                   <Tooltip />
                   <Legend />
                   <Line dataKey="Lagrange" stroke="#C800DF" strokeWidth={2} dot={false} />
                   <Line dataKey="Newton" stroke="#D97706" strokeWidth={2} dot={false} />
                   <Line dataKey="Splines" stroke="#16A34A" strokeWidth={2} dot={false} />
                 </LineChart>
               </ResponsiveContainer>
             </div>
             <div className="chart-wrap">
               <ResponsiveContainer width="100%" height={190}>
                 <ScatterChart>
                   <CartesianGrid strokeDasharray="3 3" />
                   <XAxis dataKey="day" type="number" />
                   <YAxis dataKey="value" type="number" />
                   <Tooltip />
                   <Scatter data={priceRows.map((r) => ({ day: r.day, value: r[product] }))} fill="#E60076" />
                 </ScatterChart>
               </ResponsiveContainer>
             </div>
           </div>
 
           <div className="card expressive-card">
             <h3>Tablas del metodo</h3>
             <h4>Diferencias divididas (Newton)</h4>
             <div className="table-scroll mini">
               <table><tbody>{resC.ddTable.map((row, i) => <tr key={i}>{row.slice(0, resC.ddTable.length - i).map((v, j) => <td key={j}>{fmt(v, 4)}</td>)}</tr>)}</tbody></table>
             </div>
             <h4>Coeficientes de splines</h4>
             <div className="table-scroll mini">
               <table>
                 <thead><tr><th>i</th><th>a</th><th>b</th><th>c</th><th>d</th></tr></thead>
                 <tbody>{resC.splineCoeffs.map((c) => <tr key={c.i}><td>{c.i}</td><td>{fmt(c.a, 3)}</td><td>{fmt(c.b, 3)}</td><td>{fmt(c.c, 3)}</td><td>{fmt(c.d, 3)}</td></tr>)}</tbody>
               </table>
             </div>
           </div>
         </motion.div>
       )}
    </div>
  )
}

export default ScenarioC
