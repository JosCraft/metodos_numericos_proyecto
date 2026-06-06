import { motion } from 'framer-motion'
import { sectionAnimation } from '../../lib/constants'
import { Sparkles } from 'lucide-react'

function Hero() {
  return (
    <section className="hero">
      <motion.div 
        initial="hidden" 
        whileInView="show" 
        viewport={{ once: true }} 
        variants={sectionAnimation} 
        transition={{ duration: 0.5 }}
      >
        <div className="hero-eyebrow">
          <Sparkles size={12} />
          <span>Proyecto Final · Métodos Numéricos</span>
        </div>
        <h1>Modelado de abastecimiento, inflación y umbrales sociales en Bolivia</h1>
        <p className="hero-desc">
          Simulador interactivo con cinco escenarios numéricos avanzados para analizar distribución de combustible,
          vaciado de reservas, curvas de precios de la canasta básica familiar, impacto de la pérdida del poder adquisitivo e hitos críticos de descontento o sostenibilidad.
        </p>
        <div className="hero-badges">
          <span className="badge badge-a">Sistemas Lineales</span>
          <span className="badge badge-b">EDO Runge-Kutta</span>
          <span className="badge badge-c">Interpolación Splines</span>
          <span className="badge badge-d">Integración Numérica</span>
          <span className="badge badge-e">Búsqueda de Raíces</span>
        </div>
      </motion.div>
    </section>
  )
}

export default Hero
