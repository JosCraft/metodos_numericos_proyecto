import { motion } from 'framer-motion'
import { sectionAnimation } from '../lib/constants'
import { fmt } from '../lib/math'
import type { ConclusionSummary } from '../types'
import { CheckSquare, AlertTriangle, Lightbulb, TrendingUp } from 'lucide-react'

type Props = {
  summary: ConclusionSummary
}

function Conclusions({ summary }: Props) {
  return (
    <motion.div 
      initial="hidden" 
      animate="show" 
      variants={sectionAnimation} 
      className="scenario-page"
    >
      <header className="page-header ph-home">
        <div className="ph-icon ph-icon-a">
          <CheckSquare size={28} />
        </div>
        <div className="ph-body">
          <h1>Conclusiones y Recomendaciones del Modelo</h1>
          <p>
            Análisis de resultados consolidados e interpretación macroeconómica del simulador para el contexto de Bolivia, 
            detallando limitaciones e ideas para futuras optimizaciones numéricas.
          </p>
        </div>
      </header>

      <div className="grid grid-2" style={{ marginBottom: 'var(--s-5)' }}>
        <div className="card expressive-card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
            <TrendingUp size={18} /> Resultados Consolidados
          </h3>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <li>
              <strong>Escenario A (Sistemas Lineales):</strong>{' '}
              {summary.fastestA 
                ? `Convergencia alcanzada en ${summary.fastestA} iteraciones con el método seleccionado.` 
                : 'Sin ejecución registrada en la sesión.'}
            </li>
            <li>
              <strong>Escenario B (EDO Reservas):</strong>{' '}
              {summary.depletionB 
                ? `El nivel crítico del 20% de reserva inicial se alcanza en el día ${fmt(summary.depletionB, 2)}.` 
                : 'N/A (Reservas no agotadas o simulación pendiente).'}
            </li>
            <li>
              <strong>Escenario C (Interpolación Precios):</strong>{' '}
              {summary.topProduct 
                ? `El producto de la canasta básica familiar con mayor inflación registrada es: ${summary.topProduct}.` 
                : 'Sin ejecución registrada.'}
            </li>
            <li>
              <strong>Escenario D (Integración de Gasto):</strong>{' '}
              {summary.powerLoss 
                ? `Se estima una pérdida acumulada del poder adquisitivo de ${fmt(summary.powerLoss, 2)} Bs.` 
                : 'Sin ejecución registrada.'}
            </li>
            <li>
              <strong>Escenario E (Raíces y Umbrales):</strong>{' '}
              {summary.thresholdE 
                ? `El gasto familiar acumulado supera el límite salarial neto alrededor del día ${fmt(summary.thresholdE, 2)}.` 
                : 'Sin ejecución registrada.'}
            </li>
          </ul>
        </div>

        <div className="grid" style={{ gap: 'var(--s-4)' }}>
          <div className="card expressive-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', margin: 0 }}>
              <AlertTriangle size={18} /> Limitaciones del Modelo
            </h3>
            <p style={{ fontSize: '14px', margin: 0 }}>
              El modelo asume una demanda determinista y datos de precios de naturaleza discreta. No se incorporan factores 
              estocásticos como shocks de oferta, bloqueos de rutas prolongados de manera dinámica, o cambios drásticos en los 
              hábitos de consumo del mercado boliviano.
            </p>
          </div>

          <div className="card expressive-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', margin: 0 }}>
              <Lightbulb size={18} /> Propuestas de Mejora
            </h3>
            <p style={{ fontSize: '14px', margin: 0 }}>
              Se propone la integración en tiempo real de fuentes abiertas de precios estatales bolivianos (INE / MDRyT), la aplicación de 
              algoritmos dinámicos de optimización de rutas con restricciones variables y el desarrollo de simulaciones 
              probabilísticas de Montecarlo para el abastecimiento.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default Conclusions
