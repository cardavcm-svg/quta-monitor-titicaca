# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

<div align="center">

# QUTA-MONITOR
### Sistema Inteligente de Monitoreo Hidro-Ambiental del Lago Titicaca (Sector Boliviano)

[![Live Demo](https://img.shields.io/badge/Plataforma_en_Vivo-GitHub_Pages-0ea5e9?style=for-the-badge&logo=github)](https://cardavcm-svg.github.io/quta-monitor-titicaca/)
[![React](https://img.shields.io/badge/React_19-Vite-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://reactjs.org/)
[![Math Engine](https://img.shields.io/badge/Motor_Numérico-JavaScript_Puro-10b981?style=for-the-badge)](src/utils/numEngine.js)

**Plataforma de Simulación Numérica, Vigilancia Territorial y Auditoría de Errores**  
`3,812 m s.n.m.` · Copacabana · Bahía de Cohana · Estrecho de Tiquina · Isla del Sol

</div>

---

## Enlaces de Evaluación Rápida

* **Aplicación Web Interactiva (En Vivo):** [https://cardavcm-svg.github.io/quta-monitor-titicaca/](https://cardavcm-svg.github.io/quta-monitor-titicaca/)
* **Repositorio de Código Fuente:** [https://github.com/cardavcm-svg/quta-monitor-titicaca](https://github.com/cardavcm-svg/quta-monitor-titicaca)

---

## 1. Resumen Ejecutivo

**QUTA-MONITOR** es una plataforma web científica de estilo SCADA desarrollada con **React, Vite y Tailwind CSS**, respaldada por un **motor de análisis numérico escrito íntegramente desde cero en JavaScript** (`src/utils/numEngine.js`), sin dependencias matemáticas externas.

El sistema modela cuatro problemáticas hidro-ambientales críticas del Lago Titicaca en Bolivia bajo tres **Escenarios Climáticos** (**Normal**, **Sequía** e **Inundación**), permitiendo calibrar parámetros físicos en tiempo real y auditar la precisión, estabilidad y convergencia de distintos métodos numéricos frente a soluciones analíticas de referencia.

---

## 2. Arquitectura del Proyecto

```text
quta-monitor-titicaca/
├── index.html                   # Documento base HTML5
├── package.json                 # Dependencias y scripts de construcción
├── vite.config.js               # Configuración de Vite y ruta base de despliegue
├── src/
│   ├── main.jsx                 # Punto de entrada de la aplicación React
│   ├── index.css                # Estilos globales y diseño panorámico SCADA
│   ├── App.jsx                  # Centro de Control: visor batimétrico, gráficas, bitácora y SQL
│   └── utils/
│       ├── numEngine.js         # Motor Numérico Puro (EDO, Raíces, Cuadratura, SPD, Splines)
│       └── titicacaModels.js    # Formulación física, escenarios climáticos y referencias exactas
└── README.md                    # Documentación académica y manual de uso---

### Bloque 2 de 3: Funcionamiento de la Interfaz, Módulos, Variables y Métodos
```powershell
@'

---

## 3. Funcionamiento de la Interfaz Web

La plataforma se organiza en **cuatro vistas operativas** accesibles desde la barra superior:

1. **Centro de Simulación:**
   * **Panel de Calibración (Izquierda):** Selección de los **4 Módulos Territoriales**, conmutador de **Escenario Climático** (`Normal`, `Sequía`, `Inundación`), deslizadores/entradas numéricas de parámetros físicos y registro en bitácora.
   * **Visor Batimétrico Satelital:** Mapa vectorial dinámico del Lago Mayor y Lago Menor (Wiñaymarka) que ajusta la cota del espejo de agua y los indicadores de alerta según la simulación.
   * **Gráficas Científicas Interactivas:** Trazado comparativo de cada algoritmo numérico con demarcación de **Zona Segura** vs. **Zona Crítica** y cursor interactivo (*crosshair*) para lectura puntual de coordenadas.
   * **Auditoría Numérica en Vivo:** Tabla comparativa que evalúa cada método frente a la solución exacta mediante **Error Absoluto** ($E_{\text{abs}}$), **Error Relativo** ($E_{\text{rel}}$), **Error Porcentual** ($\%$) e **Iteraciones / Pasos**.
2. **Bitácora de Simulaciones:** Persistencia local (`localStorage`) de corridas ejecutadas con exportación a archivo **JSON** auditado.
3. **Variables y Modelos:** Catálogo interactivo con las ecuaciones gobernantes, variables de estado (con unidades) y parámetros calibrables sincronizados en tiempo real.
4. **Esquema SQL:** Modelo relacional normalizado (`PostgreSQL / SQLite`) preparado para almacenamiento institucional de series temporales.

---

## 4. Modelos Matemáticos, Variables y Métodos Numéricos

| Módulo Territorial | Ecuación / Modelo Gobernante | Variables de Estado (Salida) | Parámetros Calibrables (Entrada) | Algoritmos Numéricos Implementados |
| :--- | :--- | :--- | :--- | :--- |
| **M1. Retroceso Hídrico y Migración**<br>*(Copacabana – Cohana)* | $\frac{dH}{dt} = -v(t),\ \frac{dv}{dt} = a$<br>$\Delta H = \int_0^{t_{\max}} v(t)\,dt$<br>$H(t_{\text{cruce}}) = h_{\text{calado}}$ | `t` (días), `H(t)` (m), `v(t)` (m/día), `ΔH` (m), `t_cruce` (días), `P_mig` (%) | `h0` (m), `v0` (m/día), `a` (m/día²), `hCalado` (m), `dt` (días), `tMax` (días) | **EDO:** RK4, RK2 (Heun)<br>**Integración:** Simpson 1/3, Trapecio, Romberg<br>**Raíces:** Newton-Raphson, Bisección, Secante |
| **M2. Toxicidad Minera y Biodiversidad**<br>*(Cuencas Katari y Suches)* | $D(t) = d_0 + \alpha t + \beta t^2$<br>$D(t_{\text{letal}}) = \text{umbral}$<br>$A\mathbf{x} = \mathbf{b}\ (\text{SPD } 4\times4)$ | `t` (días), `D(t)` (U.T.), `t_letal` (días), `x` (vector SPD), `S_fauna` (%), `S_flora` (%) | `d0` (U.T.), `alpha` (U.T./día), `beta` (U.T./día²), `umbral` (U.T.), `condFactor` | **Raíces:** Newton-Raphson, Bisección, Secante<br>**Sist. Lineales SPD:** Factorización LU, Gradiente Conjugado, Gauss-Seidel, Jacobi |
| **M3. Oleaje, Vientos y Resuspensión**<br>*(Estrecho de Tiquina)* | $m\ddot{x} + c\dot{x} + kx = F_{\text{amp}}\cos(\omega_0 t)$<br>$E = \int_0^{t_{\max}} x(t)^2\,dt$ | `t` (s), `x(t)` (m), `v(t)` (m/s), `E` (m²·s), `ω₀` (rad/s) | `m` (kg norm.), `c` (N·s/m), `k` (N/m), `fAmp` (N), `dt` (s), `tMax` (s) | **EDO 2do Orden:** RK4 vs. RK2 (Sistema $2\times2$)<br>**Integración:** Romberg, Simpson 1/3, Trapecio |
| **M4. Sensores, Turismo e ICV**<br>*(Isla del Sol – Copacabana)* | $S(t) \approx y_{\text{real}}(t)$<br>$E_{\text{abs}}(t) = \|S(t) - y_{\text{real}}(t)\|$<br>$\text{ICV} \in [0, 100]$ | `t` (días), `y(t)` (mg/L O₂), `S(t)` (mg/L), `E_abs` (mg/L), `ICV` (0–100) | `nNodes` (boyas), `noise` (mg/L), `umbral` (mg/L) | **Interpolación:** Splines Cúbicos Naturales, Newton Dif. Divididas, Lagrange<br>**Raíces:** Bisección, Secante |


2. **Instalar dependencias:** `npm install`
3. **Levantar el servidor local:** `npm run dev`
4. **Acceder a la plataforma:** Abrir en el navegador `http://localhost:5173/`
