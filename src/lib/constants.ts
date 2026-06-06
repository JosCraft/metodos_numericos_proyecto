import type { PriceRow } from '../types'

export const navItems = [
  ['inicio', 'Inicio'],
  ['escenario-a', 'Escenario A'],
  ['escenario-b', 'Escenario B'],
  ['escenario-c', 'Escenario C'],
  ['escenario-d', 'Escenario D'],
  ['escenario-e', 'Escenario E'],
  ['conclusiones', 'Conclusiones'],
] as const

export const defaultPrices: PriceRow[] = [
  { day: 1, Papa: 8, Arroz: 5, Aceite: 15 },
  { day: 5, Papa: 10, Arroz: 6, Aceite: 16 },
  { day: 10, Papa: 13, Arroz: 7, Aceite: 18 },
  { day: 15, Papa: 16, Arroz: 9, Aceite: 22 },
  { day: 20, Papa: 19, Arroz: 11, Aceite: 25 },
  { day: 25, Papa: 21, Arroz: 12, Aceite: 27 },
  { day: 30, Papa: 22, Arroz: 13, Aceite: 28 },
]

export const sectionAnimation = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
}
