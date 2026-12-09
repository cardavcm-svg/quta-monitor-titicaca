import { NumEngine } from './numEngine';

export const MODULES_CONFIG = {
  m1: {
    id: 'm1',
    shortTitle: '1. Retroceso Hidrico, Varamiento y Migracion',
    subtitle: 'Descenso de nivel por sequia/mineria en Copacabana-Cohana y presion migratoria riberena',
    question: 'En que dia el lago cae bajo el calado de lanchas y cuanto impulsa la perdida de agua a la migracion rural?',
    scenarios: {
      NORMAL: { h0: 2.40, v0: 0.008, a: 0.00001, hCalado: 1.20, dt: 2, tMax: 180, desc: 'Ano hidrologico promedio en Lago Menor (Winaymarka). Evaporacion y captacion moderadas.' },
      SEQUIA: { h0: 2.05, v0: 0.015, a: 0.000025, hCalado: 1.20, dt: 4, tMax: 180, desc: 'Sequia severa + extraccion minera (Katari/Suches). Descenso acelerado y alta presion migratoria.' },
      INUNDACION: { h0: 2.75, v0: -0.012, a: 0.00008, hCalado: 3.10, dt: 4, tMax: 180, desc: 'Inundacion por lluvias extremas en el Altiplano: crecida rapida hacia cota de desborde ribereno (3.10 m).' },
    }
  },
  m2: {
    id: 'm2',
    shortTitle: '2. Toxicidad Minera, Flora y Fauna Acuatica',
    subtitle: 'Impacto de pasivos mineros (Katari/Suches) y nutrientes sobre totora, carachi y pejerrey',
    question: 'Cuando alcanza la contaminacion el umbral letal para peces/totora y como responde la calibracion SPD?',
    scenarios: {
      NORMAL: { d0: 15, alpha: 0.25, beta: 0.0012, umbral: 65, condFactor: 10, desc: 'Carga controlada de metales y nutrientes; supervivencia alta de flora (totora) y fauna nativa.' },
      SEQUIA: { d0: 26, alpha: 0.52, beta: 0.0030, umbral: 65, condFactor: 10, desc: 'Sequia concentra drenaje acido minero; mortandad severa de carachi/pejerrey y perdida de totoral.' },
      INUNDACION: { d0: 22, alpha: 0.35, beta: 0.0015, umbral: 65, condFactor: 1.0002, desc: 'Inundacion arrastra relaves mineros y desestabiliza la calibracion SPD (condicionamiento extremo).' },
    }
  },
  m3: {
    id: 'm3',
    shortTitle: '3. Oleaje, Vientos y Resuspension Minera',
    subtitle: 'Agitacion mecanica en jaulas de truchas (Tiquina) y resuspension de sedimentos pesados',
    question: 'Cual es la amplitud maxima del oleaje vespertino y la energia que resuspende metales del fondo?',
    scenarios: {
      NORMAL: { m: 1.0, c: 0.35, k: 4.0, fAmp: 0.0, dt: 0.05, tMax: 12, desc: 'Oleaje leve vespertino (F(t)=0): vibracion libre subamortiguada dentro de margenes seguros.' },
      SEQUIA: { m: 1.0, c: 0.14, k: 4.0, fAmp: 2.3, dt: 0.12, tMax: 12, desc: 'Sequia + vientos en aguas someras: alta energia resuspende plomo y arsenico del lecho.' },
      INUNDACION: { m: 0.85, c: 0.12, k: 6.5, fAmp: 2.6, dt: 0.06, tMax: 12, desc: 'Tormenta severa de inundacion en Tiquina: rafagas intensas superan el limite estructural de jaulas (+1.2 m).' },
    }
  },
  m4: {
    id: 'm4',
    shortTitle: '4. Sensores, Turismo y Calidad de Vida (ICV)',
    subtitle: 'Reconstruccion de monitoreo fisico-quimico y calculo de bienestar comunitario en Copacabana',
    question: 'Que interpolacion reconstruye mejor los datos perdidos de calidad de agua y el Indice de Calidad de Vida?',
    scenarios: {
      NORMAL: { nNodes: 7, noise: 0.0, umbral: 4.5, mode: 'smooth', desc: '7 boyas de monitoreo sobre senal limpia de O2 y flujo turistico estable (ICV optimo).' },
      SEQUIA: { nNodes: 9, noise: 0.45, umbral: 4.5, mode: 'noisy', desc: 'Sequia y floracion algal perturban boyas (+/- 0.45 mg/L); caida en ingresos turisticos e ICV.' },
      INUNDACION: { nNodes: 11, noise: 0.0, umbral: 4.5, mode: 'runge', desc: 'Inundacion con pulso abrupto de turbidez (Fenomeno de Runge en 11 nodos equidistantes).' },
    }
  }
};
export function runModuleSimulation(moduleId, scenarioKey, p) {
  if (moduleId === 'm1') {
    const exactH = t => p.h0 - p.v0 * t - 0.5 * p.a * t * t;
    const exactV = t => p.v0 + p.a * t;
    const odeFn = (t, y) => [-y[1], p.a];
    const rk2 = NumEngine.solveODE(odeFn, 0, [p.h0, p.v0], p.tMax, p.dt, 'RK2');
    const rk4 = NumEngine.solveODE(odeFn, 0, [p.h0, p.v0], p.tMax, p.dt, 'RK4');

    const lastExact = exactH(p.tMax);
    const lastRK2 = rk2[rk2.length - 1].y[0];
    const lastRK4 = rk4[rk4.length - 1].y[0];

    const exactInt = p.v0 * p.tMax + 0.5 * p.a * p.tMax * p.tMax;
    const intTrap = NumEngine.trapezoid(exactV, 0, p.tMax, 20);
    const intSimp = NumEngine.simpson13(exactV, 0, p.tMax, 20);
    const intRomb = NumEngine.romberg(exactV, 0, p.tMax, 4).value;

    const fRoot = t => exactH(t) - p.hCalado;
    const dfRoot = t => -exactV(t);
    const disc = p.v0 * p.v0 - 4 * (-0.5 * p.a) * (p.h0 - p.hCalado);
    const r1 = disc >= 0 ? (-p.v0 + Math.sqrt(disc)) / (-p.a) : NaN;
    const r2 = disc >= 0 ? (-p.v0 - Math.sqrt(disc)) / (-p.a) : NaN;
    const exactRoot = [r1, r2].filter(v => v >= 0).sort((a, b) => a - b)[0] ?? NaN;

    const rBis = NumEngine.bisection(fRoot, 0, p.tMax * 2);
    const rNew = NumEngine.newtonRaphson(fRoot, dfRoot, 25);
    const rSec = NumEngine.secant(fRoot, 10, 45);
    const migPressure = Math.min(100, Math.max(5, (Math.abs(p.h0 - lastRK4) / p.h0) * 85));

    return {
      methodsApplied: [{ family: 'EDO', name: 'Runge-Kutta RK4 y RK2', role: 'Evolucion del nivel H(t)' }, { family: 'Integracion', name: 'Simpson 1/3, Trapecio y Romberg', role: 'Volumen acumulado' }, { family: 'Raices', name: 'Newton-Raphson, Biseccion y Secante', role: 'Dia exacto de varamiento/desborde' }],
      lakeState: { levelRatio: Math.max(0.25, Math.min(1.25, lastRK4 / 2.4)), alertLevel: scenarioKey === 'NORMAL' ? 'normal' : 'danger', badge: `Nivel final: ${lastRK4.toFixed(2)} m (Umbral: ${p.hCalado} m)` },
      summaryCards: [
        { label: 'Nivel Final (RK4)', value: `${lastRK4.toFixed(4)} m`, sub: `Analitico: ${lastExact.toFixed(4)} m` },
        { label: 'Dia Cruce Umbral (Newton)', value: isNaN(rNew.root) || rNew.root < 0 ? 'Sin cruce' : `Dia ${rNew.root.toFixed(2)}`, sub: `Exacto: ${isNaN(exactRoot) ? 'N/A' : `Dia ${exactRoot.toFixed(2)}`}` },
        { label: 'Presion Migratoria Riberena', value: `${migPressure.toFixed(1)}%`, sub: `Variacion acumulada: ${Math.abs(intSimp).toFixed(3)} m` },
      ],
      methodsTable: [
        { family: 'EDO', method: 'RK2 (Heun)', approx: lastRK2, exact: lastExact, ...NumEngine.calcErrors(lastRK2, lastExact), iter: rk2.length - 1 },
        { family: 'EDO', method: 'RK4 Clasico', approx: lastRK4, exact: lastExact, ...NumEngine.calcErrors(lastRK4, lastExact), iter: rk4.length - 1 },
        { family: 'Integracion', method: 'Trapecio (n=20)', approx: intTrap, exact: exactInt, ...NumEngine.calcErrors(intTrap, exactInt), iter: 20 },
        { family: 'Integracion', method: 'Simpson 1/3 (n=20)', approx: intSimp, exact: exactInt, ...NumEngine.calcErrors(intSimp, exactInt), iter: 20 },
        { family: 'Integracion', method: 'Romberg (k=4)', approx: intRomb, exact: exactInt, ...NumEngine.calcErrors(intRomb, exactInt), iter: 4 },
        { family: 'Raices', method: 'Biseccion', approx: rBis.root, exact: exactRoot, ...NumEngine.calcErrors(rBis.root, exactRoot), iter: rBis.iterations.length },
        { family: 'Raices', method: 'Newton-Raphson', approx: rNew.root, exact: exactRoot, ...NumEngine.calcErrors(rNew.root, exactRoot), iter: rNew.iterations.length },
        { family: 'Raices', method: 'Secante', approx: rSec.root, exact: exactRoot, ...NumEngine.calcErrors(rSec.root, exactRoot), iter: rSec.iterations.length },
      ],
      charts: [
        {
          title: 'Evolucion del Nivel del Lago H(t) [m] y Zona de Peligro',
          methodTag: 'Metodos: EDO Runge-Kutta (RK4 / RK2) + Raices (Newton-Raphson)',
          xLabel: 'Tiempo (dias)',
          yLabel: 'Nivel H (m)',
          threshold: { value: p.hCalado, type: scenarioKey === 'INUNDACION' ? 'above' : 'below', label: scenarioKey === 'INUNDACION' ? `COTA DESBORDE (${p.hCalado} m)` : `CALADO CRITICO VARAMIENTO (${p.hCalado} m)` },
          series: [
            { name: 'Curva Analitica', color: '#38bdf8', data: rk4.map(pt => ({ x: pt.t, y: exactH(pt.t) })) },
            { name: 'Aprox. RK4', color: '#34d399', dashed: true, data: rk4.map(pt => ({ x: pt.t, y: pt.y[0] })) },
            { name: 'Aprox. RK2', color: '#fbbf24', dashed: true, data: rk2.map(pt => ({ x: pt.t, y: pt.y[0] })) },
          ],
          markers: !isNaN(rNew.root) && rNew.root >= 0 && rNew.root <= p.tMax ? [{ x: rNew.root, y: p.hCalado, label: `Cruce Dia ${rNew.root.toFixed(1)}` }] : []
        },
        {
          title: 'Convergencia de Metodos de Raices (Error por Iteracion)',
          methodTag: 'Metodos: Biseccion vs Newton-Raphson vs Secante',
          xLabel: 'Iteracion',
          yLabel: 'Error Paso',
          threshold: { value: 0.01, type: 'above', label: 'TOLERANCIA OBJETIVO' },
          series: [
            { name: 'Biseccion', color: '#f472b6', points: true, data: rBis.iterations.slice(0, 15).map(it => ({ x: it.iter, y: it.error })) },
            { name: 'Newton-Raphson', color: '#34d399', points: true, data: rNew.iterations.map(it => ({ x: it.iter, y: it.error })) },
            { name: 'Secante', color: '#fbbf24', points: true, data: rSec.iterations.map(it => ({ x: it.iter, y: it.error })) },
          ]
        }
      ],
      mathConclusion: `RK4 y Simpson 1/3 reproducen la trayectoria con error practicamente nulo. Newton-Raphson localiza el cruce critico en ${rNew.iterations.length} iteraciones frente a ${rBis.iterations.length} de Biseccion.`,
      domainConclusion: `Bajo escenario ${scenarioKey}, el nivel del lago alcanza ${lastRK4.toFixed(2)} m, generando una presion migratoria riberena del ${migPressure.toFixed(1)}% en Copacabana y Cohana.`
    };
  }

  if (moduleId === 'm2') {
    const fD = t => p.d0 + p.alpha * t + p.beta * t * t - p.umbral;
    const dfD = t => p.alpha + 2 * p.beta * t;
    const exactRoot = (-p.alpha + Math.sqrt(p.alpha ** 2 - 4 * p.beta * (p.d0 - p.umbral))) / (2 * p.beta);

    const rBis = NumEngine.bisection(fD, 0, 200);
    const rNew = NumEngine.newtonRaphson(fD, dfD, 30);
    const rSec = NumEngine.secant(fD, 10, 50);

    const xStar = [1.5, 2.0, 1.2, 0.8];
    const c = p.condFactor;
    const A = [[4 * c, 1, 0.5, 0.2], [1, 3.5 * c, 0.8, 0.3], [0.5, 0.8, 3.0 * c, 0.4], [0.2, 0.3, 0.4, 2.5 * c]];
    if (p.condFactor < 2) {
      A[0] = [1000, 999, 998, 997]; A[1] = [999, 998.05, 997.02, 996.01];
      A[2] = [998, 997.02, 996.10, 995.05]; A[3] = [997, 996.01, 995.05, 994.20];
    }
    const b = A.map(row => row.reduce((acc, v, j) => acc + v * xStar[j], 0));

    const solLU = NumEngine.solveLU(A, b);
    const solJac = NumEngine.solveJacobi(A, b, 1e-6, 80);
    const solGS = NumEngine.solveGaussSeidel(A, b, 1e-6, 80);
    const solCG = NumEngine.solveConjugateGradient(A, b, 1e-6, 80);

    const vecErr = v => Math.sqrt(v.reduce((acc, val, i) => acc + (val - xStar[i]) ** 2, 0));
    const ts = Array.from({ length: 41 }, (_, i) => i * 2.5);
    const dFinal = p.d0 + p.alpha * 100 + p.beta * 10000;
    const faunaSurv = Math.max(5, Math.min(100, 100 - (dFinal / p.umbral) * 55));
    const floraSurv = Math.max(10, Math.min(100, 100 - (dFinal / p.umbral) * 42));

    return {
      methodsApplied: [{ family: 'Raices', name: 'Newton-Raphson, Biseccion y Secante', role: 'Dia de umbral letal D(t)' }, { family: 'Sist. Lineales SPD', name: 'Factorizacion LU, Gradiente Conjugado, Gauss-Seidel y Jacobi', role: 'Calibracion de parametros toxicos' }],
      lakeState: { levelRatio: scenarioKey === 'SEQUIA' ? 0.72 : scenarioKey === 'INUNDACION' ? 1.18 : 0.96, alertLevel: scenarioKey === 'NORMAL' ? 'normal' : 'danger', badge: `Toxicidad dia 100: ${dFinal.toFixed(1)} (Umbral letal: ${p.umbral})` },
      summaryCards: [
        { label: 'Dia Umbral Letal (Newton)', value: `Dia ${rNew.root.toFixed(2)}`, sub: `Analitico: ${exactRoot.toFixed(2)} dias` },
        { label: 'Supervivencia Fauna / Flora', value: `${faunaSurv.toFixed(0)}% / ${floraSurv.toFixed(0)}%`, sub: 'Carachi-Pejerrey / Totora-Llacho' },
        { label: 'Gradiente Conjugado (Iter)', value: `${solCG.iterations.length} iter`, sub: `GS: ${solGS.iterations.length} | Jacobi: ${solJac.iterations.length}` },
      ],
      methodsTable: [
        { family: 'Raices', method: 'Biseccion', approx: rBis.root, exact: exactRoot, ...NumEngine.calcErrors(rBis.root, exactRoot), iter: rBis.iterations.length },
        { family: 'Raices', method: 'Newton-Raphson', approx: rNew.root, exact: exactRoot, ...NumEngine.calcErrors(rNew.root, exactRoot), iter: rNew.iterations.length },
        { family: 'Raices', method: 'Secante', approx: rSec.root, exact: exactRoot, ...NumEngine.calcErrors(rSec.root, exactRoot), iter: rSec.iterations.length },
        { family: 'Sist. Lineales', method: 'Factorizacion LU', approx: solLU.x[0], exact: xStar[0], abs: vecErr(solLU.x), rel: vecErr(solLU.x) / 2.9, pct: (vecErr(solLU.x) / 2.9) * 100, iter: 1 },
        { family: 'Sist. Lineales', method: 'Jacobi', approx: solJac.x[0], exact: xStar[0], abs: vecErr(solJac.x), rel: vecErr(solJac.x) / 2.9, pct: (vecErr(solJac.x) / 2.9) * 100, iter: solJac.iterations.length },
        { family: 'Sist. Lineales', method: 'Gauss-Seidel', approx: solGS.x[0], exact: xStar[0], abs: vecErr(solGS.x), rel: vecErr(solGS.x) / 2.9, pct: (vecErr(solGS.x) / 2.9) * 100, iter: solGS.iterations.length },
        { family: 'Sist. Lineales', method: 'Gradiente Conjugado', approx: solCG.x[0], exact: xStar[0], abs: vecErr(solCG.x), rel: vecErr(solCG.x) / 2.9, pct: (vecErr(solCG.x) / 2.9) * 100, iter: solCG.iterations.length },
      ],
      charts: [
        {
          title: 'Acumulacion Toxica Minera D(t) y Zona Letal',
          methodTag: 'Metodos: Polinomio Cuadratico + Raices (Newton-Raphson / Biseccion)',
          xLabel: 'Tiempo (dias)',
          yLabel: 'Indice Toxicidad D(t)',
          threshold: { value: p.umbral, type: 'above', label: `UMBRAL LETAL FAUNA/FLORA (${p.umbral})` },
          series: [
            { name: 'Curva Toxicidad D(t)', color: '#38bdf8', data: ts.map(t => ({ x: t, y: p.d0 + p.alpha * t + p.beta * t * t })) },
          ],
          markers: [{ x: rNew.root, y: p.umbral, label: `Colapso Dia ${rNew.root.toFixed(1)}` }]
        },
        {
          title: 'Residuo ||Ax - b|| en Calibracion SPD',
          methodTag: 'Metodos: Gradiente Conjugado vs Gauss-Seidel vs Jacobi (Sistema 4x4)',
          xLabel: 'Iteracion',
          yLabel: 'Norma Residual',
          threshold: { value: 1.0, type: 'above', label: 'ZONA DE NO CONVERGENCIA' },
          series: [
            { name: 'Jacobi', color: '#fbbf24', points: true, data: solJac.iterations.slice(0, 25).map(it => ({ x: it.iter, y: it.residual })) },
            { name: 'Gauss-Seidel', color: '#38bdf8', points: true, data: solGS.iterations.slice(0, 25).map(it => ({ x: it.iter, y: it.residual })) },
            { name: 'Grad. Conjugado', color: '#34d399', points: true, data: solCG.iterations.slice(0, 25).map(it => ({ x: it.iter, y: it.residual })) },
          ]
        }
      ],
      mathConclusion: `Gradiente Conjugado converge en <= 4 pasos en matrices SPD bien condicionadas; bajo arrastre extremo, Jacobi y Gauss-Seidel estancan su residuo.`,
      domainConclusion: `Los pasivos mineros (Katari/Milluni y Suches) cruzan el umbral letal en el dia ${rNew.root.toFixed(1)}, reduciendo la fauna nativa al ${faunaSurv.toFixed(0)}% y los totorales al ${floraSurv.toFixed(0)}%.`
    };
  }
  if (moduleId === 'm3') {
    const omega0 = Math.sqrt(p.k / p.m);
    const zeta = p.c / (2 * Math.sqrt(p.m * p.k));
    const omegaD = zeta < 1 ? omega0 * Math.sqrt(1 - zeta * zeta) : 0;
    const exactFree = t => (p.fAmp !== 0 || zeta >= 1) ? NaN : Math.exp(-zeta * omega0 * t) * (Math.cos(omegaD * t) + (zeta * omega0 / omegaD) * Math.sin(omegaD * t));

    const odeFn = (t, y) => [y[1], (p.fAmp * Math.cos(omega0 * t) - p.c * y[1] - p.k * y[0]) / p.m];
    const rk2 = NumEngine.solveODE(odeFn, 0, [1.0, 0.0], p.tMax, p.dt, 'RK2');
    const rk4 = NumEngine.solveODE(odeFn, 0, [1.0, 0.0], p.tMax, p.dt, 'RK4');
    const refRK4 = NumEngine.solveODE(odeFn, 0, [1.0, 0.0], p.tMax, 0.002, 'RK4');

    const refFinal = p.fAmp === 0 && zeta < 1 ? exactFree(p.tMax) : refRK4[refRK4.length - 1].y[0];
    const rk2Final = rk2[rk2.length - 1].y[0];
    const rk4Final = rk4[rk4.length - 1].y[0];

    const spRef = NumEngine.cubicSplineBuild(refRK4.map(d => d.t), refRK4.map(d => d.y[0] ** 2));
    const energyFn = t => NumEngine.cubicSplineEval(spRef, t);
    const eTrap = NumEngine.trapezoid(energyFn, 0, p.tMax, 60);
    const eSimp = NumEngine.simpson13(energyFn, 0, p.tMax, 60);
    const eRomb = NumEngine.romberg(energyFn, 0, p.tMax, 5).value;
    const maxAmp = Math.max(...rk4.map(d => Math.abs(d.y[0])));

    return {
      methodsApplied: [{ family: 'EDO 2do Orden', name: 'Runge-Kutta RK4 y RK2 (Sistema 2x2)', role: 'Oscilacion mecanica x(t)' }, { family: 'Integracion', name: 'Romberg, Simpson 1/3 y Trapecio', role: 'Energia de resuspension x(t)^2' }],
      lakeState: { levelRatio: scenarioKey === 'SEQUIA' ? 0.72 : scenarioKey === 'INUNDACION' ? 1.18 : 0.96, alertLevel: maxAmp > 1.2 ? 'danger' : 'normal', badge: `Amplitud oleaje: ${maxAmp.toFixed(2)} m (Limite seguro: 1.20 m)` },
      summaryCards: [
        { label: 'Amplitud Maxima Oleaje', value: `${maxAmp.toFixed(3)} m`, sub: `Frecuencia natural w0: ${omega0.toFixed(2)} rad/s` },
        { label: 'Posicion Final RK4 vs Ref', value: `${rk4Final.toFixed(4)} m`, sub: `Error abs: ${NumEngine.calcErrors(rk4Final, refFinal).abs.toExponential(2)}` },
        { label: 'Energia Resuspension', value: `${eSimp.toFixed(4)} m2*s`, sub: `Romberg: ${eRomb.toFixed(4)} m2*s` },
      ],
      methodsTable: [
        { family: 'EDO', method: 'RK2 (Heun)', approx: rk2Final, exact: refFinal, ...NumEngine.calcErrors(rk2Final, refFinal), iter: rk2.length - 1 },
        { family: 'EDO', method: 'RK4 Clasico', approx: rk4Final, exact: refFinal, ...NumEngine.calcErrors(rk4Final, refFinal), iter: rk4.length - 1 },
        { family: 'Integracion', method: 'Trapecio (n=60)', approx: eTrap, exact: eRomb, ...NumEngine.calcErrors(eTrap, eRomb), iter: 60 },
        { family: 'Integracion', method: 'Simpson 1/3 (n=60)', approx: eSimp, exact: eRomb, ...NumEngine.calcErrors(eSimp, eRomb), iter: 60 },
        { family: 'Integracion', method: 'Romberg (k=5)', approx: eRomb, exact: eRomb, abs: 0, rel: 0, pct: 0, iter: 5 },
      ],
      charts: [
        {
          title: 'Oscilacion de Muelles y Jaulas de Trucha x(t) [m]',
          methodTag: 'Metodos: Sistema EDO 2x2 resuelto con Runge-Kutta RK4 y RK2',
          xLabel: 'Tiempo (s)',
          yLabel: 'Desplazamiento x(t) [m]',
          threshold: { value: 1.2, type: 'above', label: 'LIMITE DANO JAULAS TRUCHAS (+1.2 m)' },
          series: [
            { name: 'Referencia Exacta', color: '#38bdf8', data: refRK4.filter((_, i) => i % 25 === 0).map(d => ({ x: d.t, y: d.y[0] })) },
            { name: 'Aprox. RK4', color: '#34d399', dashed: true, data: rk4.map(d => ({ x: d.t, y: d.y[0] })) },
            { name: 'Aprox. RK2', color: '#f43f5e', dashed: true, data: rk2.map(d => ({ x: d.t, y: d.y[0] })) },
          ]
        },
        {
          title: 'Energia de Resuspension de Sedimentos Mineros x(t)^2',
          methodTag: 'Metodos: Cuadratura de Romberg + Simpson 1/3 + Trapecio',
          xLabel: 'Tiempo (s)',
          yLabel: 'x(t)^2 [m2]',
          threshold: { value: 1.44, type: 'above', label: 'UMBRAL RESUSPENSION METALES PESADOS' },
          series: [
            { name: 'Energia x(t)^2 (RK4)', color: '#fbbf24', data: rk4.map(d => ({ x: d.t, y: d.y[0] ** 2 })) },
          ]
        }
      ],
      mathConclusion: `RK4 mantiene error O(h^4) y estabilidad incluso bajo tormentas rigidas (w0=${omega0.toFixed(1)} rad/s), donde RK2 amplifica artificialmente la oscilacion.`,
      domainConclusion: `El oleaje en Tiquina e Isla del Sol alcanza ${maxAmp.toFixed(2)} m, agitando sedimentos pesados en zonas de cria de truchas.`
    };
  }

  const trueFn = t => p.mode === 'runge' ? 1 / (1 + 25 * ((t - 5) / 5) ** 2) * 8 + 2 : 6.2 + 2.4 * Math.sin(0.55 * t);
  const xs = Array.from({ length: p.nNodes }, (_, i) => (10 / (p.nNodes - 1)) * i);
  const ys = xs.map((x, idx) => trueFn(x) + (p.noise > 0 ? Math.sin(idx * 3.1) * p.noise : 0));

  const testX = 0.5 * (xs[2] + xs[3]);
  const exactTestY = trueFn(testX);
  const valLag = NumEngine.lagrangeEval(xs, ys, testX);
  const newCoef = NumEngine.newtonDivDiffCoeffs(xs, ys);
  const valNew = NumEngine.newtonInterpEval(xs, newCoef, testX);
  const spline = NumEngine.cubicSplineBuild(xs, ys);
  const valSpl = NumEngine.cubicSplineEval(spline, testX);

  const fUmbral = t => NumEngine.cubicSplineEval(spline, t) - p.umbral;
  const rBis = NumEngine.bisection(fUmbral, 0, 10);
  const rSec = NumEngine.secant(fUmbral, 2, 6);
  const denseX = Array.from({ length: 81 }, (_, i) => i * 0.125);
  const icvScore = Math.max(15, Math.min(98, (valSpl / 8.5) * 90 - p.noise * 18));

  return {
    methodsApplied: [{ family: 'Interpolacion', name: 'Splines Cubicos Naturales, Newton y Lagrange', role: 'Reconstruccion de boyas O2' }, { family: 'Raices sobre Spline', name: 'Biseccion y Secante', role: 'Deteccion de cruce bajo umbral sanitario' }],
    lakeState: { levelRatio: scenarioKey === 'SEQUIA' ? 0.72 : scenarioKey === 'INUNDACION' ? 1.18 : 0.96, alertLevel: icvScore < 65 ? 'danger' : 'normal', badge: `ICV Comunitario: ${icvScore.toFixed(1)}/100 (O2 critico: ${p.umbral} mg/L)` },
    summaryCards: [
      { label: 'Prediccion Spline (Dato Oculto)', value: `${valSpl.toFixed(4)} mg/L`, sub: `Real: ${exactTestY.toFixed(4)} mg/L` },
      { label: 'Indice Calidad de Vida (ICV)', value: `${icvScore.toFixed(1)} / 100`, sub: icvScore > 65 ? 'Condicion Aceptable' : 'Alerta Socio-Sanitaria' },
      { label: 'Cruce Alerta O2 (Biseccion)', value: isNaN(rBis.root) ? 'Sin cruce' : `Dia ${rBis.root.toFixed(2)}`, sub: `Umbral sanitario: ${p.umbral} mg/L` },
    ],
    methodsTable: [
      { family: 'Interpolacion', method: 'Polinomio de Lagrange', approx: valLag, exact: exactTestY, ...NumEngine.calcErrors(valLag, exactTestY), iter: p.nNodes },
      { family: 'Interpolacion', method: 'Newton Dif. Divididas', approx: valNew, exact: exactTestY, ...NumEngine.calcErrors(valNew, exactTestY), iter: p.nNodes },
      { family: 'Interpolacion', method: 'Splines Cubicos Naturales', approx: valSpl, exact: exactTestY, ...NumEngine.calcErrors(valSpl, exactTestY), iter: p.nNodes - 1 },
      { family: 'Raices (Spline)', method: 'Biseccion sobre Spline', approx: rBis.root, exact: rBis.root, abs: 0, rel: 0, pct: 0, iter: rBis.iterations.length },
      { family: 'Raices (Spline)', method: 'Secante sobre Spline', approx: rSec.root, exact: rBis.root, ...NumEngine.calcErrors(rSec.root, rBis.root), iter: rSec.iterations.length },
    ],
    charts: [
      {
        title: 'Reconstruccion de Sensor de Oxigeno Disuelto [mg/L]',
        methodTag: 'Metodos: Splines Cubicos Naturales vs Lagrange vs Newton Dif. Divididas',
        xLabel: 'Tiempo (dias)',
        yLabel: 'O2 Disuelto (mg/L)',
        threshold: { value: p.umbral, type: 'below', label: `ZONA HIPOXIA PELIGROSA (< ${p.umbral} mg/L)` },
        series: [
          { name: 'Senal Real Boya', color: '#38bdf8', data: denseX.map(x => ({ x, y: trueFn(x) })) },
          { name: 'Splines Cubicos', color: '#34d399', dashed: true, data: denseX.map(x => ({ x, y: NumEngine.cubicSplineEval(spline, x) })) },
          { name: 'Lagrange / Newton', color: '#f43f5e', dashed: true, data: denseX.map(x => ({ x, y: Math.max(-2, Math.min(16, NumEngine.lagrangeEval(xs, ys, x))) })) },
          { name: 'Nodos Boya', color: '#fbbf24', points: true, data: xs.map((x, i) => ({ x, y: ys[i] })) },
        ],
        markers: [{ x: testX, y: exactTestY, label: 'Dato Oculto' }]
      },
      {
        title: 'Error Puntual Absoluto |P(t) - y_real(t)|',
        methodTag: 'Metodos: Auditoria de Error (Splines Cubicos vs Polinomio Lagrange)',
        xLabel: 'Tiempo (dias)',
        yLabel: 'Error Absoluto',
        threshold: { value: 0.5, type: 'above', label: 'ERROR INADMISIBLE DE SENSOR' },
        series: [
          { name: 'Error Splines', color: '#34d399', data: denseX.map(x => ({ x, y: Math.abs(NumEngine.cubicSplineEval(spline, x) - trueFn(x)) })) },
          { name: 'Error Lagrange', color: '#f43f5e', data: denseX.map(x => ({ x, y: Math.min(8, Math.abs(NumEngine.lagrangeEval(xs, ys, x) - trueFn(x))) })) },
        ]
      }
    ],
    mathConclusion: `Splines Cubicos evitan las oscilaciones de Runge que sufre Lagrange/Newton en los bordes de la serie.`,
    domainConclusion: `El monitoreo reconstruido en Copacabana e Isla del Sol arroja un Indice de Calidad de Vida de ${icvScore.toFixed(1)}/100.`
  };
}

export const SQL_SCHEMA_SCRIPT = `CREATE TABLE caso_estudio (id VARCHAR(10) PRIMARY KEY, nombre VARCHAR(120), modelo_version VARCHAR(20));
CREATE TABLE scenario (id SERIAL PRIMARY KEY, caso_id VARCHAR(10) REFERENCES caso_estudio(id), tipo VARCHAR(30), parametros_json TEXT, fuente_datos VARCHAR(150));
CREATE TABLE simulacion (id VARCHAR(40) PRIMARY KEY, scenario_id INT REFERENCES scenario(id), fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP, equipo VARCHAR(80), estado VARCHAR(20));
CREATE TABLE ejecucion_metodo (id SERIAL PRIMARY KEY, simulacion_id VARCHAR(40) REFERENCES simulacion(id), metodo VARCHAR(60), tolerancia DOUBLE PRECISION, paso DOUBLE PRECISION, max_iter INT, convergio BOOLEAN, tiempo_ms DOUBLE PRECISION);
CREATE TABLE iteracion_resultado (id SERIAL PRIMARY KEY, ejecucion_id INT REFERENCES ejecucion_metodo(id), numero INT, aproximacion_json TEXT, residual DOUBLE PRECISION, error_abs DOUBLE PRECISION, error_rel DOUBLE PRECISION);
CREATE TABLE resultado_resumen (id SERIAL PRIMARY KEY, ejecucion_id INT REFERENCES ejecucion_metodo(id), referencia VARCHAR(100), valor_json TEXT, metrica_error_json TEXT, interpretacion TEXT);`;

