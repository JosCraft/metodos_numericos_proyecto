import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calculator, Fuel, TrendingUp, Sigma, Target, CheckSquare, ArrowRight } from 'lucide-react'
import Hero from '../components/layout/Hero'
import { sectionAnimation } from '../lib/constants'
import type { ConclusionSummary } from '../types'
import { fmt } from '../lib/math'

type Props = {
  summary: ConclusionSummary
}

function Home({ summary }: Props) {
  const cards = [
    {
      title: 'Escenario A · Distribución de Recursos',
      desc: 'Optimización de rutas y abastecimiento usando sistemas de ecuaciones lineales (Jacobi, Gauss-Seidel, SOR, LU, Gradiente Conjugado).',
      path: '/escenario-a',
      icon: Calculator,
      colorClass: 'bento-a',
      iconBg: '#C800DF',
      status: summary.fastestA 
        ? `Simulado: ${summary.fastestA} iteraciones` 
        : 'Pendiente de simulación'
    },
    {
      title: 'Escenario B · EDO de Reservas',
      desc: 'Modelado del vaciado de tanques de combustible mediante ecuaciones diferenciales ordinarias comparando Euler, Heun y RK4.',
      path: '/escenario-b',
      icon: Fuel,
      colorClass: 'bento-b',
      iconBg: '#E60076',
      status: summary.depletionB 
        ? `Nivel crítico en día ${fmt(summary.depletionB, 2)}` 
        : 'Pendiente de simulación'
    },
    {
      title: 'Escenario C · Interpolación de Precios',
      desc: 'Seguimiento de inflación en alimentos básicos (Papa, Arroz, Aceite) empleando polinomios de Lagrange, Newton y Splines Cúbicos.',
      path: '/escenario-c',
      icon: TrendingUp,
      colorClass: 'bento-c',
      iconBg: '#D97706',
      status: summary.topProduct 
        ? `Mayor inflación: ${summary.topProduct}` 
        : 'Pendiente de simulación'
    },
    {
      title: 'Escenario D · Integración de Gasto',
      desc: 'Cálculo del gasto familiar total mensual integrado y cuantificación de la pérdida de poder adquisitivo real en Bolivia.',
      path: '/escenario-d',
      icon: Sigma,
      colorClass: 'bento-d',
      iconBg: '#16A34A',
      status: summary.powerLoss 
        ? `Pérdida: ${fmt(summary.powerLoss, 2)} Bs` 
        : 'Pendiente de simulación'
    },
    {
      title: 'Escenario E · Umbrales Críticos',
      desc: 'Cálculo del punto exacto donde la inflación supera salarios e hitos de estabilidad social con solvers de raíces no lineales.',
      path: '/escenario-e',
      icon: Target,
      colorClass: 'bento-e',
      iconBg: '#DC2626',
      status: summary.thresholdE 
        ? `Umbral superado día ${fmt(summary.thresholdE, 2)}` 
        : 'Pendiente de simulación'
    },
    {
      title: 'Conclusiones y Propuestas',
      desc: 'Síntesis automatizada del comportamiento macro y micro del simulador, análisis de limitaciones y planes de mitigación sugeridos.',
      path: '/conclusiones',
      icon: CheckSquare,
      colorClass: 'bento-conc',
      iconBg: 'linear-gradient(135deg, #C800DF, #E60076)',
      status: 'Ver reporte final'
    }
  ]

  return (
    <motion.div 
      initial="hidden" 
      animate="show" 
      variants={sectionAnimation} 
      className="grid"
      style={{ gap: 'var(--s-6)' }}
    >
      <Hero />

      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: 'var(--s-4)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text)' }}>
          Módulos del Simulador
        </h2>

        <div className="bento-grid">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <Link 
                key={card.path} 
                to={card.path} 
                className={`bento-card ${card.colorClass}`}
              >
                <div 
                  className="bento-icon" 
                  style={{ background: card.iconBg }}
                >
                  <Icon size={22} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', width: '100%', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: card.status.includes('Pendiente') ? 'var(--text-muted)' : 'var(--primary)' }}>
                    {card.status}
                  </span>
                  <ArrowRight className="bento-arrow" size={16} />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

export default Home
