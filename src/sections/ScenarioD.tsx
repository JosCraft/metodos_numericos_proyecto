import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Sigma } from 'lucide-react'
import { sectionAnimation } from '../lib/constants'
import { createPriceInterpolator, fmt, integrateMethodValue, simpson13, trapecio } from '../lib/math'
import type { IntMethod, PriceRow, Product, ScenarioDResult } from '../types'

type Props = {
  priceRows: PriceRow[]
  onSummary: (loss: number | null) => void
}

function ScenarioD({ priceRows, onSummary }: Props) {
  const [qtyPapa, setQtyPapa] = useState(0.5)
  const [qtyArroz, setQtyArroz] = useState(0.3)
  const [qtyAceite, setQtyAceite] = useState(0.1)
  const [salary, setSalary] = useState(2500)
  const [methodD, setMethodD] = useState<IntMethod>('Simpson 1/3')
  const [resD, setResD] = useState<ScenarioDResult | null>(null)
  const [loadingD, setLoadingD] = useState(false)

  const smoothPrice = useMemo(() => createPriceInterpolator(priceRows), [priceRows])

  const onIntegrateD = async () => {
    setLoadingD(true)
    await new Promise((r) => setTimeout(r, 220))

    const f = (t: number) => {
      const day = Math.max(1, Math.min(30, t))
      return qtyPapa * smoothPrice(day, 'Papa') + qtyArroz * smoothPrice(day, 'Arroz') + qtyAceite * smoothPrice(day, 'Aceite')
    }

    const n = 30
    const a = 1
    const b = 30

    const trap = trapecio(f, a, b, n)
    const s13 = simpson13(f, a, b, n)
    const s38 = integrateMethodValue('Simpson 3/8', f, a, b, n)
    const ref = trapecio(f, a, b, 3000)

    const real = integrateMethodValue(methodD, f, a, b, n)
    const hypothetical = 30 * (qtyPapa * priceRows[0].Papa + qtyArroz * priceRows[0].Arroz + qtyAceite * priceRows[0].Aceite)

    const areaData = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, gasto: f(i + 1) }))

    const prodFn = (p: Product) => (t: number) => {
      const day = Math.max(1, Math.min(30, t))
      const q = p === 'Papa' ? qtyPapa : p === 'Arroz' ? qtyArroz : qtyAceite
      return q * smoothPrice(day, p)
    }

    const bars = (['Papa', 'Arroz', 'Aceite'] as Product[]).map((p) => ({ producto: p, aporte: simpson13(prodFn(p), a, b, n) }))

    const out: ScenarioDResult = {
      real,
      hypothetical,
      loss: real - hypothetical,
      salaryPct: (real / salary) * 100,
      compare: [
        { metodo: 'Trapecio', valor: trap, error: Math.abs(trap - ref) },
        { metodo: 'Simpson 1/3', valor: s13, error: Math.abs(s13 - ref) },
        { metodo: 'Simpson 3/8', valor: s38, error: Math.abs(s38 - ref) },
      ],
      areaData,
      bars,
    }

    setResD(out)
    onSummary(out.loss)
    setLoadingD(false)
  }

  return (
    <div className="scenario-page">
      <header className="page-header ph-d">
        <div className="ph-icon ph-icon-d">
          <Sigma size={28} />
        </div>
        <div className="ph-body">
          <h1>Escenario D · Integración Numérica del Gasto Familiar</h1>
          <p>
            Cálculo acumulativo del gasto total en alimentos básicos a lo largo del mes. 
            Utiliza la regla del Trapecio, Simpson 1/3 y Simpson 3/8 para integrar la curva continua y cuantificar la pérdida real de poder adquisitivo.
          </p>
        </div>
      </header>

      <div className="grid grid-2">
        <div className="card expressive-card">
          <div className="form-grid">
            <label>Papa (kg/dia)<input type="number" step="0.1" value={qtyPapa} onChange={(e) => setQtyPapa(Number(e.target.value))} /></label>
            <label>Arroz (kg/dia)<input type="number" step="0.1" value={qtyArroz} onChange={(e) => setQtyArroz(Number(e.target.value))} /></label>
            <label>Aceite (L/dia)<input type="number" step="0.1" value={qtyAceite} onChange={(e) => setQtyAceite(Number(e.target.value))} /></label>
            <label>Salario mensual (Bs)<input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} /></label>
            <label>Metodo
              <select value={methodD} onChange={(e) => setMethodD(e.target.value as IntMethod)}>
                <option>Trapecio</option><option>Simpson 1/3</option><option>Simpson 3/8</option>
              </select>
            </label>
          </div>
          <div className="actions">
            <button onClick={onIntegrateD} disabled={loadingD}>{loadingD ? 'Calculando...' : 'Calcular gasto mensual'}</button>
            <button className="ghost" onClick={() => { setResD(null); onSummary(null) }}>Limpiar resultados</button>
          </div>
        </div>

        <div className="card expressive-card">
          {resD ? (
            <>
              <p className="pill">Gasto total: {fmt(resD.real, 2)} Bs</p>
              <p>Escenario sin subida: {fmt(resD.hypothetical, 2)} Bs</p>
              <p>Perdida de poder adquisitivo: <strong>{fmt(resD.loss, 2)} Bs</strong></p>
              <p>Porcentaje del salario consumido: <strong>{fmt(resD.salaryPct, 2)}%</strong></p>
            </>
          ) : <p>Ejecuta el calculo para ver impacto economico.</p>}
        </div>
      </div>

      {resD && (
        <motion.div className="grid grid-2" initial="hidden" animate="show" variants={sectionAnimation}>
          <div className="card expressive-card">
            <h3>Área de Gasto Diario</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={resD.areaData}>
                  <defs>
                    <linearGradient id="colorGasto" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C800DF" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#C800DF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="gasto" fill="url(#colorGasto)" stroke="#C800DF" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card expressive-card">
            <h3>Aporte por Producto</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={resD.bars}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="producto" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="aporte" fill="#E60076" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ScenarioD
