# Desafio Final de Metodos Numericos - Bolivia

Aplicacion web interactiva construida con React + Vite + TypeScript para simular escenarios reales de Bolivia sobre abastecimiento de combustible, evolucion de precios, gasto familiar y umbrales criticos.

## Tecnologias

- React 19 + Vite + TypeScript
- Recharts para graficos
- Framer Motion para animaciones
- Lucide React para iconografia

## Modulos implementados

1. Escenario A - Sistemas de ecuaciones lineales
- Metodos: Jacobi, Gauss-Seidel, SOR, LU y Gradiente Conjugado
- Inputs: matriz 3x3, vector b, tolerancia, iteraciones, omega
- Outputs: iteraciones, solucion final, grafico de barras, convergencia y analisis de bloqueo de ruta

2. Escenario B - Ecuaciones diferenciales ordinarias
- Metodos: Euler, Heun y RK4
- Simulacion de vaciado de reservas con opcion de panico de compra
- Comparacion de metodos en un mismo grafico y deteccion de nivel critico

3. Escenario C - Interpolacion de precios de alimentos
- Metodos: Lagrange, Newton (diferencias divididas) y Splines cubicos naturales
- Tabla editable de datos de Papa, Arroz y Aceite
- Curvas comparativas, estimacion puntual, tabla de diferencias divididas y coeficientes de spline

4. Escenario D - Integracion numerica del gasto familiar
- Metodos: Trapecio, Simpson 1/3 y Simpson 3/8
- Calculo de gasto total, gasto hipotetico sin inflacion y perdida de poder adquisitivo
- Comparacion de metodos, grafico de area y aporte por producto

5. Escenario E - Raices de ecuaciones
- Metodos: Biseccion, Newton-Raphson y Secante
- Subproblemas: umbral gasto/ingreso, tasa critica de reposicion y funcion personalizable
- Tabla de iteraciones, orden de convergencia estimado y comparacion de velocidad entre metodos

## Seccion de conclusiones

La app genera conclusiones al presionar "Ver conclusiones", incluyendo:
- convergencia del escenario A,
- dia de agotamiento o criticidad en B,
- producto con mayor inflacion en C,
- perdida de poder adquisitivo en D,
- umbral critico en E,
- limitaciones del modelo y mejoras posibles.

## Instalacion y uso

```bash
npm install
npm run dev
```

La app corre en `http://localhost:5173`.

## Build de produccion

```bash
npm run build
npm run preview
```

## Publicacion en Netlify

Este repositorio ya es compatible con despliegue estatico.
Configuracion sugerida en Netlify:
- Build command: `npm run build`
- Publish directory: `dist`

## Enlace de ejemplo

- Demo: https://tu-demo-netlify.netlify.app

(Actualiza el enlace cuando publiques tu deploy real.)
