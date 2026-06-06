import { Menu, X, Home, Calculator, Fuel, TrendingUp, Sigma, Target, CheckSquare } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

export const navItems = [
  { path: '/', label: 'Inicio', icon: Home },
  { path: '/escenario-a', label: 'Escenario A', icon: Calculator },
  { path: '/escenario-b', label: 'Escenario B', icon: Fuel },
  { path: '/escenario-c', label: 'Escenario C', icon: TrendingUp },
  { path: '/escenario-d', label: 'Escenario D', icon: Sigma },
  { path: '/escenario-e', label: 'Escenario E', icon: Target },
  { path: '/conclusiones', label: 'Conclusiones', icon: CheckSquare },
] as const

function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-mark" aria-hidden="true">
            NC
          </div>
          <div className="brand-text">
            <span className="brand-name">NumériCrisis</span>
            <span className="brand-sub">Simulador de Métodos Numéricos</span>
          </div>
        </div>

        <button
          className="nav-toggle"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className="nav-links">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={14} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Mobile drawer */}
      <nav className={`nav-drawer ${open ? "open" : ""}`}>
        {navItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
            onClick={() => setOpen(false)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default Navbar
