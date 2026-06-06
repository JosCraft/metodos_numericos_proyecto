import { useState } from 'react'
import { motion } from 'framer-motion'
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Fuel } from 'lucide-react'
import { sectionAnimation } from '../lib/constants'
import { fmt, runOde } from '../lib/math'
import type { OdeMethod, OdePoint } from '../types'

type Props = {
  onSummary: (depletion: number | null) => void
}

function ScenarioB({ onSummary }: Props) {
  const [R0, setR0] = useState(10000)
  const [entrada, setEntrada] = useState(500)
  const [consumo, setConsumo] = useState(800)
  const [panic, setPanic] = useState(true)
  const [panicFactor, setPanicFactor] = useState(2.5)
  const [panicDay, setPanicDay] = useState(5)
  const [dias, setDias] = useState(30)
  const [h, setH] = useState(0.5)
  const [methodB, setMethodB] = useState<OdeMethod>('RK4')
  const [resB, setResB] = useState<{ selected: OdePoint[]; all: Record<OdeMethod, OdePoint[]> } | null>(null)
  const [loadingB, setLoadingB] = useState(false)

  const onSimB = async () => {
    setLoadingB(true)
    await new Promise((r) => setTimeout(r, 220))

    const all: Record<OdeMethod, OdePoint[]> = {
      Euler: runOde('Euler', R0, entrada, consumo, dias, h, panic, panicFactor, panicDay),
      Heun: runOde('Heun', R0, entrada, consumo, dias, h, panic, panicFactor, panicDay),
      RK4: runOde('RK4', R0, entrada, consumo, dias, h, panic, panicFactor, panicDay),
    }

    const critical = all[methodB].find((p) => p.R <= 0.2 * R0)?.t ?? null
    onSummary(critical)
    setResB({ selected: all[methodB], all })
    setLoadingB(false)
  }

  return (
    <div className="scenario-page">
      <header className="page-header ph-b">
        <div className="ph-icon ph-icon-b">
          <Fuel size={28} />
        </div>
        <div className="ph-body">
          <h1>Escenario B · EDO de Reservas de Combustible</h1>
          <p>
            Simulación y comparación del ritmo de vaciado de las plantas de almacenamiento de combustible en Bolivia bajo condiciones críticas.
            Compara los métodos de Euler, Heun y Runge-Kutta de 4to Orden (RK4) integrando factores de pánico en la demanda.
          </p>
        </div>
      </header>

      <div className="grid grid-2">
        <div className="card expressive-card">
          <div className="form-grid">
            <label>Reserva inicial R0<input type="number" value={R0} onChange={(e) => setR0(Number(e.target.value))} /></label>
            <label>Entrada diaria<input type="number" value={entrada} onChange={(e) => setEntrada(Number(e.target.value))} /></label>
            <label>Consumo base<input type="number" value={consumo} onChange={(e) => setConsumo(Number(e.target.value))} /></label>
            <label>Dias<input type="number" value={dias} onChange={(e) => setDias(Number(e.target.value))} /></label>
            <label>Paso h<input type="number" step="0.1" value={h} onChange={(e) => setH(Number(e.target.value))} /></label>
            <label>Metodo principal
              <select value={methodB} onChange={(e) => setMethodB(e.target.value as OdeMethod)}>
                <option>Euler</option><option>Heun</option><option>RK4</option>
              </select>
            </label>
          </div>
          <label className="check"><input type="checkbox" checked={panic} onChange={(e) => setPanic(e.target.checked)} /> Activar panico de compra</label>
          {panic && (
            <div className="form-grid">
              <label>Factor panico<input type="number" step="0.1" value={panicFactor} onChange={(e) => setPanicFactor(Number(e.target.value))} /></label>
              <label>Dia inicio panico<input type="number" value={panicDay} onChange={(e) => setPanicDay(Number(e.target.value))} /></label>
            </div>
          )}
          <div className="actions">
            <button onClick={onSimB} disabled={loadingB}>{loadingB ? 'Simulando...' : 'Simular vaciado'}</button>
            <button className="ghost" onClick={() => { setResB(null); onSummary(null) }}>Limpiar resultados</button>
          </div>
        </div>

        <div className="card expressive-card">
          <h3>Interpretacion</h3>
          {resB ? (
            <>
              <p>
                Con {methodB}, el nivel critico (20% de R0) se alcanza en el dia {
                  resB.selected.find((p) => p.R <= 0.2 * R0)?.t?.toFixed(2) ?? 'no alcanzado'
                }.
              </p>
              <p>
                Diferencia Euler vs RK4 final: {
                  (() => {
                    const e = resB.all.Euler.at(-1)?.R ?? 0
                    const r = resB.all.RK4.at(-1)?.R ?? 0
                    return `${fmt(Math.abs(e - r), 2)} litros`
                  })()
                }
              </p>
            </>
          ) : <p>Ejecuta simulacion para comparar metodos.</p>}
        </div>
      </div>

      {resB && (
        <motion.div className="card expressive-card" initial="hidden" animate="show" variants={sectionAnimation}>
          <h3>Reserva vs tiempo</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={resB.all.RK4.map((pt, i) => ({
                  t: pt.t,
                  Euler: resB.all.Euler[i]?.R,
                  Heun: resB.all.Heun[i]?.R,
                  RK4: resB.all.RK4[i]?.R,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" />
                <YAxis />
                <Tooltip />
                <Legend />
                <ReferenceLine y={0.2 * R0} stroke="#DC2626" strokeDasharray="6 4" label="Nivel critico" />
                <Line dataKey="Euler" stroke="#C800DF" strokeWidth={2} dot={false} name="Euler" />
                <Line dataKey="Heun" stroke="#D97706" strokeWidth={2} dot={false} name="Heun" />
                <Line dataKey="RK4" stroke="#E60076" strokeWidth={2} dot={false} name="RK4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ScenarioB
