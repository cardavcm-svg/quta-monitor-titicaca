import React, { useState, useMemo } from 'react';
import { MODULES_CONFIG, runModuleSimulation, SQL_SCHEMA_SCRIPT } from './utils/titicacaModels';

function LakeTiticacaMap({ lakeState, scenario }) {
  const scale = lakeState?.levelRatio || 1;
  const isDanger = lakeState?.alertLevel === 'danger';
  const mainColor = isDanger ? (scenario === 'INUNDACION' ? '#0ea5e9' : '#f59e0b') : '#06b6d4';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
              Visor Batimétrico Satelital · Lago Titicaca (Sector Boliviano · 3,812 m s.n.m.)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Topografía ribereña: Lago Mayor, Península de Copacabana, Estrecho de Tiquina y Wiñaymarka
          </p>
        </div>
        <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-sm ${
          isDanger
            ? 'bg-rose-500/15 text-rose-300 border-rose-500/50'
            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/50'
        }`}>
          {isDanger ? '⚠ ALERTA HIDRO-AMBIENTAL' : '✓ CONDICIÓN OPERATIVA NORMAL'} · {lakeState?.badge}
        </span>
      </div>

      <svg viewBox="0 0 960 250" className="w-full h-60 bg-[#040b18] rounded-xl border border-slate-800">
        <defs>
          <radialGradient id="lakeGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={mainColor} stopOpacity="0.45" />
            <stop offset="70%" stopColor={mainColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.05" />
          </radialGradient>
          <pattern id="geoGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#1e293b" strokeWidth="0.7" />
          </pattern>
        </defs>

        {/* Cuadrícula geográfica satelital */}
        <rect width="960" height="250" fill="url(#geoGrid)" />
        <text x="14" y="18" fontSize="9.5" fill="#475569" fontFamily="monospace">LAT 15°50&apos;S · LON 69°15&apos;W</text>
        <text x="946" y="18" textAnchor="end" fontSize="9.5" fill="#475569" fontFamily="monospace">LAT 16°25&apos;S · LON 68°35&apos;W</text>

        {/* Línea de costa histórica de referencia (3,812 m) */}
        <path
          d="M 85,48 C 145,16 260,18 355,46 C 405,62 435,88 468,108 C 482,116 495,114 510,104 C 555,78 655,74 755,95 C 835,112 868,155 835,195 C 790,225 655,222 565,192 C 522,178 498,144 476,134 C 455,145 430,178 375,188 C 310,198 275,158 318,128 C 345,110 315,92 265,115 C 195,146 105,132 85,48 Z"
          fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="5 4"
        />

        {/* Espejo de agua dinámico con batimetría */}
        <g transform={`translate(475, 125) scale(${scale}) translate(-475, -125)`}>
          <path
            d="M 95,52 C 150,22 258,24 350,50 C 400,65 432,90 468,110 C 482,117 495,115 510,106 C 554,82 650,78 748,98 C 824,114 855,154 824,190 C 782,218 652,215 565,187 C 522,174 498,142 476,132 C 455,143 430,174 378,183 C 316,192 284,155 324,127 C 350,109 320,94 270,116 C 202,145 114,132 95,52 Z"
            fill="url(#lakeGlow)" stroke={mainColor} strokeWidth="2.4"
          />
          {/* Curva batimétrica profunda (Lago Mayor) */}
          <ellipse cx="235" cy="72" rx="85" ry="26" fill="none" stroke={mainColor} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Curva batimétrica somera (Wiñaymarka) */}
          <ellipse cx="675" cy="148" rx="95" ry="30" fill="none" stroke={mainColor} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 3" />
        </g>

        {/* Islas principales */}
        <ellipse cx="285" cy="74" rx="14" ry="6" transform="rotate(-22 285 74)" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
        <ellipse cx="322" cy="84" rx="8" ry="4" transform="rotate(-15 322 84)" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />

        {/* Afluentes mineros */}
        <path d="M 885,42 Q 805,72 745,98" fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeDasharray="5 3" />
        <rect x="705" y="22" width="198" height="20" rx="4" fill="#4c0519" stroke="#f43f5e" strokeWidth="1" />
        <text x="804" y="35" textAnchor="middle" fontSize="10" fill="#fecdd3" fontWeight="bold">Afluente Katari / Milluni (Minería)</text>

        <path d="M 190,14 Q 225,30 250,42" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
        <rect x="92" y="8" width="112" height="19" rx="4" fill="#451a03" stroke="#f59e0b" strokeWidth="1" />
        <text x="148" y="21" textAnchor="middle" fontSize="10" fill="#fde68a" fontWeight="bold">Río Suches (Minería)</text>

        {/* Boyas y estaciones con pulso de telemetría */}
        {[
          { x: 285, y: 74, name: 'Isla del Sol / Luna', detail: 'Boyas O₂ & Oleaje' },
          { x: 356, y: 142, name: 'Copacabana', detail: 'Calado / Turismo / ICV' },
          { x: 476, y: 121, name: 'Estrecho de Tiquina', detail: 'Jaulas de Truchas' },
          { x: 725, y: 155, name: 'Bahía de Cohana', detail: 'Totora / Toxicidad Minera' },
        ].map((st, idx) => (
          <g key={idx}>
            <circle cx={st.x} cy={st.y} r="10" fill="#34d399" fillOpacity="0.22" />
            <circle cx={st.x} cy={st.y} r="5" fill="#10b981" stroke="#020617" strokeWidth="1.8" />
            <rect x={st.x + 9} y={st.y - 13} width="128" height="28" rx="5" fill="#0f172a" fillOpacity="0.9" stroke="#334155" strokeWidth="0.8" />
            <text x={st.x + 15} y={st.y - 1} fontSize="10.5" fill="#f8fafc" fontWeight="bold">{st.name}</text>
            <text x={st.x + 15} y={st.y + 11} fontSize="9" fill="#38bdf8">{st.detail}</text>
          </g>
        ))}

        {/* Rosa de los vientos y escala */}
        <g transform="translate(46, 205)">
          <circle cx="0" cy="0" r="16" fill="#0f172a" stroke="#475569" strokeWidth="1" />
          <polygon points="0,-12 3,0 0,-3 -3,0" fill="#38bdf8" />
          <polygon points="0,12 3,0 0,3 -3,0" fill="#64748b" />
          <text x="0" y="-19" textAnchor="middle" fontSize="9" fill="#94a3b8" fontWeight="bold">N</text>
        </g>
        <text x="80" y="236" fontSize="10" fill="#94a3b8">
          --- Cota histórica 3,812 m s.n.m.   |   ··· Curvas batimétricas (Lago Mayor 280 m / Wiñaymarka 9 m)
        </text>
      </svg>
    </div>
  );
}

function LineChart({ chart }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const W = 740, H = 340, PAD_L = 68, PAD_R = 24, PAD_T = 24, PAD_B = 44;

  const allPts = chart.series.flatMap(s => s.data.filter(d => isFinite(d.x) && isFinite(d.y)));
  if (allPts.length === 0) return null;

  const thVal = chart.threshold?.value;
  const minX = Math.min(...allPts.map(d => d.x));
  const maxX = Math.max(...allPts.map(d => d.x)) || 1;
  const rawMinY = Math.min(...allPts.map(d => d.y), ...(isFinite(thVal) ? [thVal] : []));
  const rawMaxY = Math.max(...allPts.map(d => d.y), ...(isFinite(thVal) ? [thVal] : []));
  const spanY = rawMaxY - rawMinY || 1;
  const minY = rawMinY - spanY * 0.14;
  const maxY = rawMaxY + spanY * 0.14;

  const mapX = x => PAD_L + ((x - minX) / (maxX - minX || 1)) * (W - PAD_L - PAD_R);
  const mapY = y => H - PAD_B - ((y - minY) / (maxY - minY || 1)) * (H - PAD_T - PAD_B);

  const yTop = PAD_T;
  const yBot = H - PAD_B;
  const yTh = isFinite(thVal) ? Math.max(yTop, Math.min(yBot, mapY(thVal))) : null;
  const dangerAbove = chart.threshold?.type === 'above';

  const primarySeries = chart.series[0]?.data || [];
  const lastVal = primarySeries[primarySeries.length - 1]?.y;
  const peakVal = Math.max(...primarySeries.map(d => d.y));
  const lowVal = Math.min(...primarySeries.map(d => d.y));

  const handleMouseMove = e => {
    if (primarySeries.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    const dataX = minX + ((svgX - PAD_L) / (W - PAD_L - PAD_R)) * (maxX - minX);
    let best = 0;
    let bestDist = Infinity;
    primarySeries.forEach((pt, idx) => {
      const dist = Math.abs(pt.x - dataX);
      if (dist < bestDist) { bestDist = dist; best = idx; }
    });
    setHoverIdx(best);
  };

  const activeX = hoverIdx !== null && primarySeries[hoverIdx] ? primarySeries[hoverIdx].x : null;
  const gradId = `grad_${chart.title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 14)}`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between text-left">
      {/* Encabezado profesional */}
      <div className="mb-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-bold text-white tracking-tight">{chart.title}</h4>
          {chart.methodTag && (
            <span className="px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-500/40 text-[11px] font-mono text-cyan-300">
              {chart.methodTag}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-slate-800/90">
          <span className="flex items-center gap-1.5 text-emerald-300 font-medium">
            <span className="w-3 h-3 rounded-sm bg-emerald-500/25 border border-emerald-500/60 inline-block" /> Zona Segura
          </span>
          <span className="flex items-center gap-1.5 text-rose-300 font-medium">
            <span className="w-3 h-3 rounded-sm bg-rose-500/25 border border-rose-500/60 inline-block" /> Zona Crítica
          </span>
          {chart.series.map((s, idx) => (
            <span key={idx} className="flex items-center gap-1.5 text-slate-200 font-medium">
              <span className="w-4 h-0.5 inline-block" style={{ backgroundColor: s.color }} />
              {s.name}
            </span>
          ))}
        </div>
      </div>

      {/* Lienzo SVG interactivo */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
        className="w-full h-[330px] bg-[#040b18] rounded-xl border border-slate-800 cursor-crosshair select-none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chart.series[0]?.color || '#38bdf8'} stopOpacity="0.32" />
            <stop offset="100%" stopColor={chart.series[0]?.color || '#38bdf8'} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Bandas de umbral Normal vs Peligro */}
        {yTh !== null && (
          <>
            <rect x={PAD_L} y={dangerAbove ? yTop : yTh} width={W - PAD_L - PAD_R} height={Math.max(0, dangerAbove ? yTh - yTop : yBot - yTh)} fill="#f43f5e" fillOpacity="0.13" />
            <rect x={PAD_L} y={dangerAbove ? yTh : yTop} width={W - PAD_L - PAD_R} height={Math.max(0, dangerAbove ? yBot - yTh : yTh - yTop)} fill="#10b981" fillOpacity="0.08" />
            <line x1={PAD_L} y1={yTh} x2={W - PAD_R} y2={yTh} stroke="#f43f5e" strokeWidth="2" strokeDasharray="6 4" />
            <rect x={PAD_L + 8} y={yTh - 19} width={chart.threshold.label.length * 6.2 + 14} height="16" rx="4" fill="#4c0519" stroke="#f43f5e" strokeWidth="0.8" />
            <text x={PAD_L + 15} y={yTh - 8} textAnchor="start" fontSize="9.5" fill="#fecdd3" fontWeight="bold">
              {chart.threshold.label}
            </text>
          </>
        )}

        {/* Cuadrícula científica */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const yVal = minY + t * (maxY - minY);
          const yPos = mapY(yVal);
          return (
            <g key={i}>
              <line x1={PAD_L} y1={yPos} x2={W - PAD_R} y2={yPos} stroke="#1e293b" strokeWidth="0.9" />
              <text x={PAD_L - 8} y={yPos + 4} textAnchor="end" fontSize="10.5" fill="#94a3b8" fontFamily="monospace">
                {(Math.abs(yVal) >= 1000 || (Math.abs(yVal) < 0.01 && yVal !== 0)) ? yVal.toExponential(1) : yVal.toFixed(2)}
              </text>
            </g>
          );
        })}

        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => {
          const xVal = minX + t * (maxX - minX);
          const xPos = mapX(xVal);
          return (
            <g key={i}>
              <line x1={xPos} y1={yTop} x2={xPos} y2={yBot} stroke="#0f172a" strokeWidth="0.9" />
              <text x={xPos} y={H - PAD_B + 18} textAnchor="middle" fontSize="10.5" fill="#94a3b8" fontFamily="monospace">
                {xVal.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Área sombreada bajo la curva principal */}
        {!chart.series[0]?.points && primarySeries.length > 1 && (() => {
          const valid = primarySeries.filter(d => isFinite(d.x) && isFinite(d.y));
          const areaD = `${valid.map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.x).toFixed(1)} ${mapY(d.y).toFixed(1)}`).join(' ')} L ${mapX(valid[valid.length - 1].x).toFixed(1)} ${yBot} L ${mapX(valid[0].x).toFixed(1)} ${yBot} Z`;
          return <path d={areaD} fill={`url(#${gradId})`} />;
        })()}

        {/* Series de datos */}
        {chart.series.map((s, idx) => {
          const valid = s.data.filter(d => isFinite(d.x) && isFinite(d.y));
          const pathD = valid.map((d, i) => `${i === 0 ? 'M' : 'L'} ${mapX(d.x).toFixed(1)} ${mapY(d.y).toFixed(1)}`).join(' ');
          return (
            <g key={idx}>
              {!s.points && <path d={pathD} fill="none" stroke={s.color} strokeWidth="2.8" strokeDasharray={s.dashed ? '6 4' : undefined} />}
              {s.points && valid.map((d, i) => <circle key={i} cx={mapX(d.x)} cy={mapY(d.y)} r="4.2" fill={s.color} stroke="#020617" strokeWidth="1" />)}
            </g>
          );
        })}

        {/* Marcadores críticos */}
        {(chart.markers || []).map((m, i) => {
          const mx = mapX(m.x);
          const my = mapY(m.y);
          return (
            <g key={i}>
              <circle cx={mx} cy={my} r="6.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
              <rect x={mx - 50} y={my - 32} width="100" height="18" rx="5" fill="#881337" stroke="#fb7185" strokeWidth="1" />
              <text x={mx} y={my - 20} textAnchor="middle" fontSize="10" fill="#fff1f2" fontWeight="bold">
                {m.label}
              </text>
            </g>
          );
        })}

        {/* Cursor interactivo (Crosshair) + Tooltip flotante */}
        {activeX !== null && (() => {
          const cx = mapX(activeX);
          const boxX = cx > W - 210 ? cx - 185 : cx + 12;
          return (
            <g>
              <line x1={cx} y1={yTop} x2={cx} y2={yBot} stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 3" />
              {chart.series.map((s, si) => {
                const pt = s.data[hoverIdx];
                if (!pt || !isFinite(pt.y)) return null;
                return <circle key={si} cx={mapX(pt.x)} cy={mapY(pt.y)} r="4.8" fill={s.color} stroke="#ffffff" strokeWidth="1.5" />;
              })}
              <rect x={boxX} y={yTop + 8} width="174" height={24 + chart.series.length * 16} rx="7" fill="#0f172a" fillOpacity="0.95" stroke="#38bdf8" strokeWidth="1" />
              <text x={boxX + 10} y={yTop + 23} fontSize="10" fill="#38bdf8" fontWeight="bold" fontFamily="monospace">
                X = {activeX.toFixed(2)}
              </text>
              {chart.series.map((s, si) => {
                const pt = s.data[hoverIdx];
                const valTxt = pt && isFinite(pt.y) ? (Math.abs(pt.y) >= 1000 || (Math.abs(pt.y) < 0.01 && pt.y !== 0) ? pt.y.toExponential(2) : pt.y.toFixed(4)) : 'N/A';
                return (
                  <text key={si} x={boxX + 10} y={yTop + 39 + si * 16} fontSize="10" fill={s.color} fontFamily="monospace">
                    {s.name.slice(0, 12)}: {valTxt}
                  </text>
                );
              })}
            </g>
          );
        })()}

        {/* Ejes y títulos */}
        <line x1={PAD_L} y1={yTop} x2={PAD_L} y2={yBot} stroke="#475569" strokeWidth="1.2" />
        <line x1={PAD_L} y1={yBot} x2={W - PAD_R} y2={yBot} stroke="#475569" strokeWidth="1.2" />
        <text x={16} y={(PAD_T + H - PAD_B) / 2} textAnchor="middle" fontSize="11" fill="#cbd5e1" fontWeight="600" transform={`rotate(-90, 16, ${(PAD_T + H - PAD_B) / 2})`}>
          {chart.yLabel}
        </text>
        <text x={(PAD_L + W - PAD_R) / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="#cbd5e1" fontWeight="600">
          {chart.xLabel} (pase el cursor para inspeccionar puntos)
        </text>
      </svg>

      {/* Barra inferior de telemetría estadística del gráfico */}
      <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-800/80 text-xs font-mono">
        <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block font-sans">Mínimo Serie</span>
          <span className="text-slate-200 font-bold">{isFinite(lowVal) ? lowVal.toFixed(4) : '—'}</span>
        </div>
        <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block font-sans">Máximo Serie</span>
          <span className="text-slate-200 font-bold">{isFinite(peakVal) ? peakVal.toFixed(4) : '—'}</span>
        </div>
        <div className="bg-slate-950/90 px-3 py-1.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-400 block font-sans">Valor Terminal</span>
          <span className="text-cyan-300 font-bold">{isFinite(lastVal) ? lastVal.toFixed(4) : '—'}</span>
        </div>
      </div>
    </div>
  );
}
const MODULE_VARIABLES = {
  m1: {
    formula: 'dH/dt = -v(t),  dv/dt = a   |   ΔH = ∫ v(t) dt   |   H(t_cruce) = h_calado',
    stateVars: [
      { sym: 't', name: 'Tiempo de simulación', unit: 'días', desc: 'Variable independiente en el horizonte [0, tMax].' },
      { sym: 'H(t)', name: 'Nivel o profundidad del lago', unit: 'm', desc: 'Cota del espejo de agua en muelle/orilla (Copacabana–Cohana).' },
      { sym: 'v(t)', name: 'Velocidad de cambio de nivel', unit: 'm/día', desc: 'Tasa instantánea de descenso (>0) o crecida (<0).' },
      { sym: 'ΔH', name: 'Variación acumulada', unit: 'm', desc: 'Integral definida del caudal/descenso entre 0 y tMax.' },
      { sym: 't_cruce', name: 'Día de cruce crítico', unit: 'días', desc: 'Raíz donde el nivel alcanza el calado o cota de desborde.' },
      { sym: 'P_mig', name: 'Presión migratoria ribereña', unit: '%', desc: 'Indicador socioeconómico por pérdida de área productiva.' },
    ],
    params: [
      { key: 'h0', name: 'Nivel inicial del lago', unit: 'm' },
      { key: 'v0', name: 'Velocidad inicial de variación', unit: 'm/día' },
      { key: 'a', name: 'Aceleración hidrológica', unit: 'm/día²' },
      { key: 'hCalado', name: 'Umbral crítico de calado / desborde', unit: 'm' },
      { key: 'dt', name: 'Paso de integración temporal', unit: 'días' },
      { key: 'tMax', name: 'Horizonte total de simulación', unit: 'días' },
    ]
  },
  m2: {
    formula: 'D(t) = d0 + α·t + β·t²   |   D(t_letal) = umbral   |   A·x = b (SPD 4×4)',
    stateVars: [
      { sym: 't', name: 'Tiempo de exposición', unit: 'días', desc: 'Variable independiente evaluada en [0, 100] días.' },
      { sym: 'D(t)', name: 'Índice de toxicidad minera', unit: 'U.T.', desc: 'Acumulación de metales pesados y nutrientes en Bahía de Cohana.' },
      { sym: 't_letal', name: 'Día de umbral letal', unit: 'días', desc: 'Instante crítico de colapso para fauna y flora nativa.' },
      { sym: 'x', name: 'Vector de calibración SPD', unit: 'adim.', desc: 'Parámetros [x₁, x₂, x₃, x₄] resueltos vía LU, GC, GS y Jacobi.' },
      { sym: 'S_fauna', name: 'Supervivencia fauna nativa', unit: '%', desc: 'Población estimada de carachi y pejerrey.' },
      { sym: 'S_flora', name: 'Supervivencia flora acuática', unit: '%', desc: 'Cobertura de totorales y llacho.' },
    ],
    params: [
      { key: 'd0', name: 'Concentración tóxica de línea base', unit: 'U.T.' },
      { key: 'alpha', name: 'Tasa lineal de pasivos mineros', unit: 'U.T./día' },
      { key: 'beta', name: 'Tasa cuadrática de bioacumulación', unit: 'U.T./día²' },
      { key: 'umbral', name: 'Límite letal para especies', unit: 'U.T.' },
      { key: 'condFactor', name: 'Factor de condicionamiento κ(A)', unit: 'adim.' },
    ]
  },
  m3: {
    formula: 'm·x"(t) + c·x\'(t) + k·x(t) = F_amp·cos(ω₀·t)   |   E = ∫ x(t)² dt',
    stateVars: [
      { sym: 't', name: 'Tiempo de ráfaga', unit: 's', desc: 'Variable independiente en segundos [0, tMax].' },
      { sym: 'x(t)', name: 'Desplazamiento vertical del oleaje', unit: 'm', desc: 'Oscilación en muelles y jaulas de truchas (Tiquina).' },
      { sym: 'v(t)', name: 'Velocidad vertical de ola', unit: 'm/s', desc: 'Primera derivada dx/dt del movimiento oscilatorio.' },
      { sym: 'E', name: 'Energía de resuspensión', unit: 'm²·s', desc: 'Integral ∫ x(t)² dt que agita sedimentos pesados del fondo.' },
      { sym: 'ω₀', name: 'Frecuencia natural', unit: 'rad/s', desc: 'Frecuencia propia √(k/m) de la estructura flotante.' },
    ],
    params: [
      { key: 'm', name: 'Masa efectiva del sistema flotante', unit: 'kg (norm.)' },
      { key: 'c', name: 'Coeficiente de amortiguamiento', unit: 'N·s/m' },
      { key: 'k', name: 'Rigidez de amarre / flotabilidad', unit: 'N/m' },
      { key: 'fAmp', name: 'Amplitud de fuerza del viento', unit: 'N' },
      { key: 'dt', name: 'Paso temporal EDO', unit: 's' },
      { key: 'tMax', name: 'Duración de la tormenta simulada', unit: 's' },
    ]
  },
  m4: {
    formula: 'S(t) ≈ y_real(t)   |   E_abs(t) = |S(t) - y_real(t)|   |   ICV ∈ [0, 100]',
    stateVars: [
      { sym: 't', name: 'Tiempo de muestreo', unit: 'días', desc: 'Intervalo de monitoreo continuo en boyas [0, 10] días.' },
      { sym: 'y(t)', name: 'Oxígeno disuelto (O₂)', unit: 'mg/L', desc: 'Calidad físico-química medida en Isla del Sol y Copacabana.' },
      { sym: 'S(t)', name: 'Curva reconstruida (Splines)', unit: 'mg/L', desc: 'Interpolación cúbica natural frente a Lagrange/Newton.' },
      { sym: 'E_abs', name: 'Error puntual de sensor', unit: 'mg/L', desc: 'Desviación absoluta respecto a la señal real.' },
      { sym: 'ICV', name: 'Índice de Calidad de Vida', unit: '0–100', desc: 'Bienestar comunitario por salud ambiental y turismo.' },
    ],
    params: [
      { key: 'nNodes', name: 'Número de boyas equidistantes', unit: 'nodos' },
      { key: 'noise', name: 'Perturbación / ruido de sensor', unit: 'mg/L' },
      { key: 'umbral', name: 'Límite sanitario mínimo de O₂', unit: 'mg/L' },
    ]
  }
};

export default function App() {
  const [activeMod, setActiveMod] = useState('m1');
  const [scenario, setScenario] = useState('NORMAL');
  const [customParams, setCustomParams] = useState(() => ({ ...MODULES_CONFIG.m1.scenarios.NORMAL }));
  const [tab, setTab] = useState('sim');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('quta_monitor_history') || '[]'); } catch { return []; }
  });

  const handleSelectModule = modId => {
    setActiveMod(modId);
    setCustomParams({ ...MODULES_CONFIG[modId].scenarios[scenario] });
  };

  const handleSelectScenario = sc => {
    setScenario(sc);
    setCustomParams({ ...MODULES_CONFIG[activeMod].scenarios[sc] });
  };

  const simResult = useMemo(() => runModuleSimulation(activeMod, scenario, customParams), [activeMod, scenario, customParams]);

  const saveSimulation = () => {
    const record = {
      id: `SIM-${Date.now().toString().slice(-6)}`,
      fecha: new Date().toLocaleString('es-BO'),
      modulo: MODULES_CONFIG[activeMod].shortTitle,
      escenario: scenario,
      parametros: customParams,
      resumen: simResult.summaryCards,
    };
    const updated = [record, ...history].slice(0, 25);
    setHistory(updated);
    localStorage.setItem('quta_monitor_history', JSON.stringify(updated));
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quta-monitor-titicaca-reporte.json';
    a.click();
  };

  const mod = MODULES_CONFIG[activeMod];
  const numericKeys = Object.entries(customParams).filter(([, v]) => typeof v === 'number');

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 font-sans text-left">
      <header className="w-full border-b border-slate-800 bg-slate-900/95 backdrop-blur sticky top-0 z-20">
        <div className="w-full px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center font-black text-slate-950 text-lg">
              QM
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold text-white">QUTA-MONITOR</h1>
                <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  ● Telemetría Bolivia · 3,812 m s.n.m.
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Sistema de Monitoreo Hidro-Ambiental, Minería, Biodiversidad y Calidad de Vida · Lago Titicaca
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[
              { id: 'sim', label: 'Centro de Simulación' },
              { id: 'db', label: `Bitácora (${history.length})` },
              { id: 'vars', label: 'Variables y Modelos' },
              { id: 'sql', label: 'Esquema SQL' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  tab === t.id ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="w-full px-6 py-6">
        {tab === 'sim' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-2">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Módulos de Vigilancia Territorial
                </h2>
                <div className="space-y-2">
                  {Object.values(MODULES_CONFIG).map(m => (
                    <button
                      key={m.id}
                      onClick={() => handleSelectModule(m.id)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        activeMod === m.id
                          ? 'bg-cyan-950/60 border-cyan-500/70 text-white'
                          : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-cyan-300">{m.shortTitle}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{m.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Escenario Climático
                </h3>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {[
                    { key: 'NORMAL', label: 'Normal' },
                    { key: 'SEQUIA', label: 'Sequía' },
                    { key: 'INUNDACION', label: 'Inundación' },
                  ].map(sc => (
                    <button
                      key={sc.key}
                      onClick={() => handleSelectScenario(sc.key)}
                      className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
                        scenario === sc.key
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-300 bg-slate-950 border border-slate-800 rounded-lg p-3 leading-relaxed">
                  {mod.scenarios[scenario].desc}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Calibración de Parámetros
                    </span>
                    <button onClick={() => handleSelectScenario(scenario)} className="text-[11px] text-cyan-400 hover:underline">
                      Restaurar
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {numericKeys.map(([k, val]) => (
                      <label key={k} className="block bg-slate-950 border border-slate-800 rounded-lg p-2">
                        <span className="text-[10px] font-mono uppercase text-slate-400 block">{k}</span>
                        <input
                          type="number"
                          step="any"
                          value={val}
                          onChange={e => setCustomParams({ ...customParams, [k]: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-transparent text-xs font-mono font-semibold text-cyan-300 focus:outline-none mt-0.5"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={saveSimulation}
                  className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs"
                >
                  + Registrar Simulación en Bitácora
                </button>
              </div>
            </aside>

            <section className="lg:col-span-9 space-y-5">
              <LakeTiticacaMap lakeState={simResult.lakeState} scenario={scenario} />

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                    Caso de Estudio · {mod.id.toUpperCase()} · Escenario Climático: {scenario}
                  </span>
                  <span className="text-xs text-slate-400">Motor Numérico Puro (Sin Librerías Externas)</span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{mod.shortTitle}</h2>
                <p className="text-xs text-slate-300 mt-1 italic">"{mod.question}"</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  {simResult.summaryCards.map((c, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                      <div className="text-xs text-slate-400">{c.label}</div>
                      <div className="text-lg font-extrabold text-cyan-300 mt-1 font-mono truncate">{c.value}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{c.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-3">
                  Métodos Numéricos Implementados en este Caso de Estudio
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {(simResult.methodsApplied || []).map((m, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                      <span className="text-[11px] font-mono uppercase text-emerald-400 font-bold">{m.family}</span>
                      <div className="text-sm font-bold text-white mt-0.5">{m.name}</div>
                      <div className="text-xs text-slate-400 mt-1">{m.role}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {simResult.charts.map((ch, idx) => (
                  <LineChart key={idx} chart={ch} />
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl overflow-x-auto">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-3">
                  Auditoría Numérica y Teoría de Errores (Aproximado vs Referencia)
                </h3>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 pr-4">Familia</th>
                      <th className="py-2.5 pr-4">Método</th>
                      <th className="py-2.5 pr-4">Aproximación</th>
                      <th className="py-2.5 pr-4">Referencia</th>
                      <th className="py-2.5 pr-4">Error Abs.</th>
                      <th className="py-2.5 pr-4">Error Rel.</th>
                      <th className="py-2.5 pr-4">Error %</th>
                      <th className="py-2.5">Iter/Pasos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                    {simResult.methodsTable.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40">
                        <td className="py-2.5 pr-4 font-sans text-slate-400">{row.family}</td>
                        <td className="py-2.5 pr-4 font-sans font-semibold text-slate-200">{row.method}</td>
                        <td className="py-2.5 pr-4 text-cyan-300">{isNaN(row.approx) ? 'NaN' : row.approx.toFixed(5)}</td>
                        <td className="py-2.5 pr-4 text-slate-300">{isNaN(row.exact) ? 'N/A' : row.exact.toFixed(5)}</td>
                        <td className="py-2.5 pr-4 text-amber-300">{isNaN(row.abs) ? '—' : row.abs.toExponential(2)}</td>
                        <td className="py-2.5 pr-4 text-slate-300">{isNaN(row.rel) ? '—' : row.rel.toExponential(2)}</td>
                        <td className="py-2.5 pr-4 text-emerald-300">{isNaN(row.pct) ? '—' : `${row.pct.toFixed(4)}%`}</td>
                        <td className="py-2.5 text-slate-400">{row.iter}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2">Diagnóstico Numérico</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{simResult.mathConclusion}</p>
                </div>
                <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">Impacto Ambiental y Social</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{simResult.domainConclusion}</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === 'db' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Bitácora Persistente de Simulaciones</h2>
              <button onClick={exportJSON} disabled={history.length === 0} className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs disabled:opacity-40">
                Exportar JSON
              </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">Aún no hay simulaciones registradas.</p>
            ) : (
              <div className="space-y-3">
                {history.map(item => (
                  <div key={item.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="font-mono font-bold text-cyan-400">{item.id} · {item.modulo}</span>
                      <span className="text-slate-400">{item.fecha} · Escenario: <strong>{item.escenario}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

                {tab === 'vars' && (
          <div className="space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Diccionario de Variables y Ecuaciones · {mod.shortTitle}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Selecciona cualquier módulo arriba o en el Centro de Simulación para inspeccionar sus variables.</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(MODULES_CONFIG).map(m => (
                    <button
                      key={m.id}
                      onClick={() => handleSelectModule(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        activeMod === m.id ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {m.id.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4 mb-5 font-mono text-xs text-cyan-300">
                <span className="text-slate-400 uppercase text-[10px] block mb-1">Formulación Matemática Gobernante</span>
                {MODULE_VARIABLES[activeMod].formula}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                    Variables de Estado y Salida (Calculadas)
                  </h3>
                  <div className="space-y-2.5">
                    {MODULE_VARIABLES[activeMod].stateVars.map((v, i) => (
                      <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold">{v.sym}</span>
                            <span className="text-xs font-bold text-white">{v.name}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{v.desc}</p>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 shrink-0">
                          {v.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
                    Parámetros de Entrada Calibrables (Escenario {scenario})
                  </h3>
                  <div className="space-y-2.5">
                    {MODULE_VARIABLES[activeMod].params.map((pr, i) => (
                      <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-mono text-xs font-bold text-cyan-300">{pr.key}</span>
                          <div className="text-xs text-slate-300 mt-0.5">{pr.name}</div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-xs font-bold text-white">{customParams[pr.key]}</div>
                          <div className="text-[10px] text-slate-400">{pr.unit}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'sql' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h2 className="text-base font-bold text-white mb-3">Esquema Relacional SQL</h2>
            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-emerald-300 overflow-x-auto">
              {SQL_SCHEMA_SCRIPT}
            </pre>
          </div>
        )}
      </main>
    </div>
  );
}


