// ============================================================================
// MOTOR NUMÉRICO PURO - QUTA-MONITOR (Lago Titicaca - Sector Boliviano)
// Implementación desde cero sin librerías externas caja negra.
// ============================================================================

export const NumEngine = {
  // 1. TEORÍA DE ERRORES TRANSVERSAL
  calcErrors(approx, exact) {
    if (isNaN(approx) || isNaN(exact)) return { abs: NaN, rel: NaN, pct: NaN };
    const abs = Math.abs(approx - exact);
    const rel = Math.abs(exact) > 1e-12 ? abs / Math.abs(exact) : abs;
    const pct = rel * 100;
    return { abs, rel, pct };
  },

  residualNorm(A, x, b) {
    let sum = 0;
    for (let i = 0; i < b.length; i++) {
      let ax = 0;
      for (let j = 0; j < b.length; j++) ax += A[i][j] * x[j];
      sum += (ax - b[i]) ** 2;
    }
    return Math.sqrt(sum);
  },

  // 2. SISTEMAS LINEALES (A x = b)
  solveLU(A, b) {
    const t0 = performance.now();
    const n = b.length;
    const L = Array.from({ length: n }, () => Array(n).fill(0));
    const U = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let k = i; k < n; k++) {
        let sum = 0;
        for (let j = 0; j < i; j++) sum += L[i][j] * U[j][k];
        U[i][k] = A[i][k] - sum;
      }
      for (let k = i; k < n; k++) {
        if (i === k) L[i][i] = 1;
        else {
          let sum = 0;
          for (let j = 0; j < i; j++) sum += L[k][j] * U[j][i];
          L[k][i] = (A[k][i] - sum) / U[i][i];
        }
      }
    }
    const y = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < i; j++) sum += L[i][j] * y[j];
      y[i] = b[i] - sum;
    }
    const x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = 0;
      for (let j = i + 1; j < n; j++) sum += U[i][j] * x[j];
      x[i] = (y[i] - sum) / U[i][i];
    }
    return {
      x,
      iterations: [{ iter: 1, approx: [...x], residual: this.residualNorm(A, x, b), error: 0 }],
      converged: true,
      timeMs: performance.now() - t0,
    };
  },

  solveJacobi(A, b, tol = 1e-6, maxIter = 80) {
    const t0 = performance.now();
    const n = b.length;
    let x = Array(n).fill(0);
    const iterations = [];
    let converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const xNew = Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) if (j !== i) sum += A[i][j] * x[j];
        xNew[i] = (b[i] - sum) / A[i][i];
      }
      const res = this.residualNorm(A, xNew, b);
      const stepErr = Math.sqrt(xNew.reduce((acc, v, i) => acc + (v - x[i]) ** 2, 0));
      iterations.push({ iter: k, approx: [...xNew], residual: res, error: stepErr });
      x = xNew;
      if (res < tol) { converged = true; break; }
    }
    return { x, iterations, converged, timeMs: performance.now() - t0 };
  },

  solveGaussSeidel(A, b, tol = 1e-6, maxIter = 80) {
    const t0 = performance.now();
    const n = b.length;
    const x = Array(n).fill(0);
    const iterations = [];
    let converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const prev = [...x];
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) if (j !== i) sum += A[i][j] * x[j];
        x[i] = (b[i] - sum) / A[i][i];
      }
      const res = this.residualNorm(A, x, b);
      const stepErr = Math.sqrt(x.reduce((acc, v, i) => acc + (v - prev[i]) ** 2, 0));
      iterations.push({ iter: k, approx: [...x], residual: res, error: stepErr });
      if (res < tol) { converged = true; break; }
    }
    return { x, iterations, converged, timeMs: performance.now() - t0 };
  },

  solveConjugateGradient(A, b, tol = 1e-6, maxIter = 80) {
    const t0 = performance.now();
    const n = b.length;
    const x = Array(n).fill(0);
    let r = [...b];
    let p = [...r];
    let rsOld = r.reduce((acc, v) => acc + v * v, 0);
    const iterations = [];
    let converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const Ap = A.map(row => row.reduce((acc, val, j) => acc + val * p[j], 0));
      const pAp = p.reduce((acc, val, i) => acc + val * Ap[i], 0);
      if (Math.abs(pAp) < 1e-14) break;
      const alpha = rsOld / pAp;
      for (let i = 0; i < n; i++) {
        x[i] += alpha * p[i];
        r[i] -= alpha * Ap[i];
      }
      const rsNew = r.reduce((acc, v) => acc + v * v, 0);
      const res = Math.sqrt(rsNew);
      iterations.push({ iter: k, approx: [...x], residual: res, error: Math.abs(alpha) * Math.sqrt(p.reduce((a, v) => a + v * v, 0)) });
      if (res < tol) { converged = true; break; }
      const beta = rsNew / rsOld;
      for (let i = 0; i < n; i++) p[i] = r[i] + beta * p[i];
      rsOld = rsNew;
    }
    return { x, iterations, converged, timeMs: performance.now() - t0 };
  },

  // 3. RAÍCES DE ECUACIONES
  bisection(f, a, b, tol = 1e-6, maxIter = 60) {
    const t0 = performance.now();
    const iterations = [];
    let fa = f(a), fb = f(b);
    if (fa * fb > 0) return { root: NaN, iterations: [], converged: false, timeMs: 0 };
    let mid = a, converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const prev = mid;
      mid = 0.5 * (a + b);
      const fmid = f(mid);
      const err = k === 1 ? Math.abs(b - a) : Math.abs(mid - prev);
      iterations.push({ iter: k, approx: mid, residual: Math.abs(fmid), error: err });
      if (Math.abs(fmid) < tol || err < tol) { converged = true; break; }
      if (fa * fmid < 0) { b = mid; fb = fmid; } else { a = mid; fa = fmid; }
    }
    return { root: mid, iterations, converged, timeMs: performance.now() - t0 };
  },

  newtonRaphson(f, df, x0, tol = 1e-6, maxIter = 60) {
    const t0 = performance.now();
    const iterations = [];
    let x = x0, converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const fx = f(x);
      const dfx = df(x);
      if (Math.abs(dfx) < 1e-12) return { root: x, iterations, converged: false, timeMs: performance.now() - t0 };
      const xNew = x - fx / dfx;
      const err = Math.abs(xNew - x);
      iterations.push({ iter: k, approx: xNew, residual: Math.abs(f(xNew)), error: err });
      x = xNew;
      if (Math.abs(f(x)) < tol || err < tol) { converged = true; break; }
    }
    return { root: x, iterations, converged, timeMs: performance.now() - t0 };
  },

  secant(f, x0, x1, tol = 1e-6, maxIter = 60) {
    const t0 = performance.now();
    const iterations = [];
    let a = x0, b = x1, converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const fa = f(a), fb = f(b);
      if (Math.abs(fb - fa) < 1e-12) break;
      const c = b - fb * (b - a) / (fb - fa);
      const err = Math.abs(c - b);
      iterations.push({ iter: k, approx: c, residual: Math.abs(f(c)), error: err });
      a = b; b = c;
      if (Math.abs(f(b)) < tol || err < tol) { converged = true; break; }
    }
    return { root: b, iterations, converged, timeMs: performance.now() - t0 };
  },

  // 4. INTEGRACIÓN NUMÉRICA
  trapezoid(f, a, b, n) {
    const h = (b - a) / n;
    let sum = 0.5 * (f(a) + f(b));
    for (let i = 1; i < n; i++) sum += f(a + i * h);
    return sum * h;
  },

  simpson13(f, a, b, n) {
    const m = n % 2 === 0 ? n : n + 1;
    const h = (b - a) / m;
    let sum = f(a) + f(b);
    for (let i = 1; i < m; i++) sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
    return (sum * h) / 3;
  },

  romberg(f, a, b, maxK = 5) {
    const R = Array.from({ length: maxK }, () => Array(maxK).fill(0));
    for (let i = 0; i < maxK; i++) {
      R[i][0] = this.trapezoid(f, a, b, 2 ** i);
      for (let j = 1; j <= i; j++) {
        const factor = 4 ** j;
        R[i][j] = (factor * R[i][j - 1] - R[i - 1][j - 1]) / (factor - 1);
      }
    }
    return { value: R[maxK - 1][maxK - 1], table: R };
  },

  // 5. INTERPOLACIÓN (LAGRANGE, NEWTON DIF. DIVIDIDAS, SPLINES CÚBICOS)
  lagrangeEval(xs, ys, x) {
    let total = 0;
    const n = xs.length;
    for (let i = 0; i < n; i++) {
      let term = ys[i];
      for (let j = 0; j < n; j++) {
        if (i !== j) term *= (x - xs[j]) / (xs[i] - xs[j]);
      }
      total += term;
    }
    return total;
  },

  newtonDivDiffCoeffs(xs, ys) {
    const n = xs.length;
    const coef = [...ys];
    for (let j = 1; j < n; j++) {
      for (let i = n - 1; i >= j; i--) {
        coef[i] = (coef[i] - coef[i - 1]) / (xs[i] - xs[i - j]);
      }
    }
    return coef;
  },

  newtonInterpEval(xs, coef, x) {
    let res = coef[coef.length - 1];
    for (let i = coef.length - 2; i >= 0; i--) {
      res = res * (x - xs[i]) + coef[i];
    }
    return res;
  },

  cubicSplineBuild(xs, ys) {
    const n = xs.length - 1;
    const h = Array(n).fill(0).map((_, i) => xs[i + 1] - xs[i]);
    const alpha = Array(n).fill(0);
    for (let i = 1; i < n; i++) {
      alpha[i] = (3 / h[i]) * (ys[i + 1] - ys[i]) - (3 / h[i - 1]) * (ys[i] - ys[i - 1]);
    }
    const l = Array(n + 1).fill(1);
    const mu = Array(n + 1).fill(0);
    const z = Array(n + 1).fill(0);
    for (let i = 1; i < n; i++) {
      l[i] = 2 * (xs[i + 1] - xs[i - 1]) - h[i - 1] * mu[i - 1];
      mu[i] = h[i] / l[i];
      z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
    }
    const c = Array(n + 1).fill(0);
    const b = Array(n).fill(0);
    const d = Array(n).fill(0);
    for (let j = n - 1; j >= 0; j--) {
      c[j] = z[j] - mu[j] * c[j + 1];
      b[j] = (ys[j + 1] - ys[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
      d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
    }
    return { xs, a: ys.slice(0, n), b, c: c.slice(0, n), d };
  },

  cubicSplineEval(sp, x) {
    const { xs, a, b, c, d } = sp;
    let i = xs.length - 2;
    for (let k = 0; k < xs.length - 1; k++) {
      if (x <= xs[k + 1]) { i = k; break; }
    }
    const dx = x - xs[i];
    return a[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx;
  },

  // 6. ECUACIONES DIFERENCIALES ORDINARIAS (RK2 HEUN Y RK4)
  solveODE(f, t0, y0, tf, h, method = 'RK4') {
    const steps = Math.max(1, Math.round((tf - t0) / h));
    const dt = (tf - t0) / steps;
    let t = t0;
    let y = [...y0];
    const traj = [{ t, y: [...y] }];
    for (let s = 0; s < steps; s++) {
      if (method === 'RK2') {
        const k1 = f(t, y);
        const yPred = y.map((v, i) => v + dt * k1[i]);
        const k2 = f(t + dt, yPred);
        y = y.map((v, i) => v + 0.5 * dt * (k1[i] + k2[i]));
      } else {
        const k1 = f(t, y);
        const k2 = f(t + 0.5 * dt, y.map((v, i) => v + 0.5 * dt * k1[i]));
        const k3 = f(t + 0.5 * dt, y.map((v, i) => v + 0.5 * dt * k2[i]));
        const k4 = f(t + dt, y.map((v, i) => v + dt * k3[i]));
        y = y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      }
      t += dt;
      traj.push({ t, y: [...y] });
    }
    return traj;
  }
};
