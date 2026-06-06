import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Home from './sections/Home'
import ScenarioA from './sections/ScenarioA'
import ScenarioB from './sections/ScenarioB'
import ScenarioC from './sections/ScenarioC'
import ScenarioD from './sections/ScenarioD'
import ScenarioE from './sections/ScenarioE'
import Conclusions from './sections/Conclusions'
import { defaultPrices } from './lib/constants'
import type { ConclusionSummary, PriceRow } from './types'

function App() {
  const [priceRows, setPriceRows] = useState<PriceRow[]>(defaultPrices)
  const [summary, setSummary] = useState<ConclusionSummary>({
    fastestA: null,
    depletionB: null,
    topProduct: null,
    powerLoss: null,
    thresholdE: null,
  })

  return (
    <Router>
      <div className="app-shell">
        <Navbar />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Home summary={summary} />} />
            <Route 
              path="/escenario-a" 
              element={
                <ScenarioA 
                  onSummary={(iterations) => setSummary((s) => ({ ...s, fastestA: iterations }))} 
                />
              } 
            />
            <Route 
              path="/escenario-b" 
              element={
                <ScenarioB 
                  onSummary={(depletion) => setSummary((s) => ({ ...s, depletionB: depletion }))} 
                />
              } 
            />
            <Route 
              path="/escenario-c" 
              element={
                <ScenarioC 
                  priceRows={priceRows} 
                  onChangePrices={setPriceRows} 
                  onSummary={(top) => setSummary((s) => ({ ...s, topProduct: top }))} 
                />
              } 
            />
            <Route 
              path="/escenario-d" 
              element={
                <ScenarioD 
                  priceRows={priceRows} 
                  onSummary={(loss) => setSummary((s) => ({ ...s, powerLoss: loss }))} 
                />
              } 
            />
            <Route 
              path="/escenario-e" 
              element={
                <ScenarioE 
                  priceRows={priceRows} 
                  onSummary={(threshold) => setSummary((s) => ({ ...s, thresholdE: threshold }))} 
                />
              } 
            />
            <Route 
              path="/conclusiones" 
              element={<Conclusions summary={summary} />} 
            />
          </Routes>
        </main>

        <footer className="footer">
          <p>© 2026 Métodos Numéricos Bolivia · Modelos de Abastecimiento e Inflación</p>
        </footer>
      </div>
    </Router>
  )
}

export default App
