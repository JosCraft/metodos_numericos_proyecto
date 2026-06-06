import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Calculator } from 'lucide-react'
import { sectionAnimation } from '../lib/constants'
import { fmt, solveLinear } from '../lib/math'
import type { LinearMethod, Matrix3, ScenarioAResult, Vector3 } from '../types'

type Props = {
  onSummary: (iterations: number | null) => void
}

function ScenarioA({ onSummary }: Props) {
  const [A, setA] = useState<Matrix3>([[4, 1, 1], [1, 3, 1], [1, 1, 5]])
  const [bA, setBA] = useState<Vector3>([120, 150, 90])
  const [methodA, setMethodA] = useState<LinearMethod>('jacobi')
  const [tolA, setTolA] = useState(1e-6)
  const [iterA, setIterA] = useState(100)
  const [omega, setOmega] = useState(1.25)
  const [resultA, setResultA] = useState<ScenarioAResult | null>(null)
  const [loadingA, setLoadingA] = useState(false)

  const onCalcA = async () => {
    setLoadingA(true)
    await new Promise((r) => setTimeout(r, 220))
    const result = solveLinear(A, bA, methodA, tolA, iterA, omega)
    setResultA(result)
    onSummary(result.iterations.length)
    setLoadingA(false)
  }

  const onPerturbA = async () => {
    const newA: Matrix3 = [[A[0][0], Math.max(0.1, A[0][1] * 0.2), A[0][2]], [...A[1]], [...A[2]]]
    setA(newA)
    setLoadingA(true)
    await new Promise((r) => setTimeout(r, 220))
    const result = solveLinear(newA, bA, methodA, tolA, iterA, omega)
    setResultA(result)
    onSummary(result.iterations.length)
    setLoadingA(false)
  }

  return (
    <div className="scenario-page">
      <header className="page-header ph-a">
        <div className="ph-icon ph-icon-a">
          <Calculator size={28} />
        </div>
        <div className="ph-body">
          <h1>Escenario A · Sistemas de Ecuaciones Lineales</h1>
          <p>
            Análisis y simulación de la distribución de recursos y combustible entre las diferentes zonas de Bolivia (Norte, Centro, Sur).
            Ajusta los valores de la matriz de transferencia y el vector de asignación para calcular las cantidades óptimas por zona.
          </p>
        </div>
      </header>

      <div className="grid grid-2">
        <div className="card expressive-card">
          <h3>Matriz A y vector b</h3>
          <table className="compact-table">
            <tbody>
              {A.map((row, i) => (
                <tr key={i}>
                  {row.map((val, j) => (
                    <td key={j}><input type="number" value={val} onChange={(e) => {
                      const copy = A.map((r) => [...r]) as Matrix3
                      copy[i][j] = Number(e.target.value)
                      setA(copy)
                    }} /></td>
                  ))}
                  <td>=</td>
                  <td><input type="number" value={bA[i]} onChange={(e) => {
                    const copy = [...bA] as Vector3
                    copy[i] = Number(e.target.value)
                    setBA(copy)
                  }} /></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="form-grid">
            <label>Metodo
              <select value={methodA} onChange={(e) => setMethodA(e.target.value as LinearMethod)}>
                <option value="jacobi">Jacobi</option>
                <option value="gauss-seidel">Gauss-Seidel</option>
                <option value="sor">SOR</option>
                <option value="lu">LU</option>
                <option value="cg">Gradiente Conjugado</option>
              </select>
            </label>
            <label>Tolerancia<input type="number" step="0.0000001" value={tolA} onChange={(e) => setTolA(Number(e.target.value))} /></label>
            <label>Max iter<input type="number" value={iterA} onChange={(e) => setIterA(Number(e.target.value))} /></label>
            {methodA === 'sor' && <label>Omega<input type="number" step="0.01" value={omega} onChange={(e) => setOmega(Number(e.target.value))} /></label>}
          </div>

          <div className="actions">
            <button onClick={onCalcA} disabled={loadingA}>{loadingA ? 'Calculando...' : 'Calcular distribucion'}</button>
            <button className="ghost" onClick={onPerturbA}>Bloquear ruta y recalcular</button>
            <button className="ghost" onClick={() => { setResultA(null); onSummary(null) }}>Limpiar resultados</button>
          </div>
        </div>

        <div className="card expressive-card">
          <h3>Resultado</h3>
          {resultA ? (
            <motion.div initial="hidden" animate="show" variants={sectionAnimation}>
              <p className="pill">x1={fmt(resultA.solution[0], 3)} · x2={fmt(resultA.solution[1], 3)} · x3={fmt(resultA.solution[2], 3)}</p>
              <p>{resultA.interpretation}</p>
            </motion.div>
          ) : <p>Ejecuta el calculo para ver iteraciones y graficos.</p>}
        </div>
      </div>

      {resultA && (
        <motion.div className="grid grid-2" initial="hidden" animate="show" variants={sectionAnimation}>
          <div className="card expressive-card">
            <h3>Convergencia del error</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={resultA.iterations}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="iter" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="error" stroke="#C800DF" name="Error" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card expressive-card">
            <h3>Distribucion por zona</h3>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={[
                  { zona: 'Norte', valor: resultA.solution[0] },
                  { zona: 'Centro', valor: resultA.solution[1] },
                  { zona: 'Sur', valor: resultA.solution[2] },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="zona" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="valor" fill="#E60076" name="Distribucion" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ScenarioA
