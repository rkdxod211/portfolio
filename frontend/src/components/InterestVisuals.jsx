import React from 'react';

// Marker drawings for the Interests section, drawn by scroll position.
// Each visual takes `p` (0 = blank, 1 = fully drawn) and `live` (fully drawn
// and on screen: run the small looping animations).

const clamp01 = (v) => Math.min(1, Math.max(0, v));
// Progress of a piece that draws while p goes from a to b.
const seg = (p, a, b) => clamp01((p - a) / (b - a));

// A stroke that draws itself. Hidden outright at 0 so round caps don't leave a dot.
function Ink({ p, a, b, className = '', ...rest }) {
    const s = seg(p, a, b);
    return (
        <path
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset={1 - s}
            className={`iv-ink ${className}`}
            style={{ opacity: s > 0 ? 1 : 0 }}
            {...rest}
        />
    );
}

// Fades and scales in while p goes from a to b.
function Pop({ p, a, b, children, className = '' }) {
    const s = seg(p, a, b);
    return (
        <g className={`iv-pop ${className}`} style={{ opacity: s, transform: `scale(${0.6 + 0.4 * s})` }}>
            {children}
        </g>
    );
}

function Label({ p, a, b, x, y, size = 26, accent = false, children, anchor }) {
    const s = seg(p, a, b);
    return (
        <text
            x={x}
            y={y}
            fontSize={size}
            textAnchor={anchor}
            className={`iv-text${accent ? ' accent' : ''}`}
            style={{ opacity: s, transform: `translateY(${(1 - s) * 8}px)` }}
        >
            {children}
        </text>
    );
}

const circlePath = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;

/* ---------- Security & Privacy: a lattice and a lock ---------- */

const ORIGIN = [170, 225];
const B1 = [62, 14];
const B2 = [22, 58];
const LATTICE = (() => {
    const pts = [];
    for (let a = -4; a <= 5; a++) {
        for (let b = -4; b <= 3; b++) {
            const x = ORIGIN[0] + a * B1[0] + b * B2[0];
            const y = ORIGIN[1] + a * B1[1] + b * B2[1];
            const inLock = x > 330 && y > 220;
            if (x > 24 && x < 456 && y > 70 && y < 380 && !inLock) {
                pts.push({ x, y, d: Math.hypot(x - ORIGIN[0], y - ORIGIN[1]) });
            }
        }
    }
    const max = Math.max(...pts.map(q => q.d));
    return pts.map(q => ({ ...q, t: q.d / max }));
})();

function SecurityVisual({ p, live }) {
    const [ox, oy] = ORIGIN;
    const lock = seg(p, 0.86, 1);
    return (
        <g className={live ? 'iv-live' : ''}>
            <Label p={p} a={0.5} b={0.7} x={28} y={44} size={30}>Λ = {'{'} z₁b₁ + z₂b₂ : z ∈ ℤ² {'}'}</Label>
            {LATTICE.map((q, i) => (
                <circle
                    key={i}
                    cx={q.x}
                    cy={q.y}
                    r={4}
                    className="iv-dot iv-twinkle"
                    style={{ opacity: seg(p, q.t * 0.3, q.t * 0.3 + 0.12), animationDelay: `${(i % 7) * 0.4}s` }}
                />
            ))}
            {/* Shortest vector ball */}
            <path d={circlePath(ox, oy, 66)} className="iv-ink iv-dashed iv-ring" style={{ opacity: seg(p, 0.62, 0.74) }} />
            {/* Basis vectors */}
            <Ink p={p} a={0.34} b={0.48} className="accent" d={`M${ox} ${oy} L${ox + B1[0]} ${oy + B1[1]}`} />
            <Ink p={p} a={0.46} b={0.52} className="accent" d={`M${ox + B1[0] - 12} ${oy + B1[1] - 10} L${ox + B1[0]} ${oy + B1[1]} L${ox + B1[0] - 14} ${oy + B1[1] + 6}`} />
            <Ink p={p} a={0.42} b={0.56} className="accent" d={`M${ox} ${oy} L${ox + B2[0]} ${oy + B2[1]}`} />
            <Ink p={p} a={0.54} b={0.6} className="accent" d={`M${ox + B2[0] - 12} ${oy + B2[1] - 8} L${ox + B2[0]} ${oy + B2[1]} L${ox + B2[0] + 4} ${oy + B2[1] - 14}`} />
            <Label p={p} a={0.5} b={0.62} x={ox + B1[0] + 8} y={oy + B1[1] - 6} size={24} accent>b₁</Label>
            <Label p={p} a={0.56} b={0.66} x={ox + B2[0] - 34} y={oy + B2[1] + 18} size={24} accent>b₂</Label>
            <Label p={p} a={0.7} b={0.82} x={ox - 120} y={oy - 84} size={22}>shortest vector?</Label>
            <Ink p={p} a={0.74} b={0.82} d={`M${ox - 70} ${oy - 76} C ${ox - 50} ${oy - 70}, ${ox - 40} ${oy - 60}, ${ox - 34} ${oy - 46}`} />

            {/* Padlock: the shackle drops shut at the end */}
            <g transform="translate(352 236)">
                <Ink p={p} a={0.66} b={0.8} d="M0 50 H 84 V 128 H 0 Z" />
                <g style={{ transform: `translateY(${(1 - lock) * -22}px)` }}>
                    <Ink p={p} a={0.76} b={0.88} d="M16 50 V 30 A 26 26 0 0 1 68 30 V 50" />
                </g>
                <Ink p={p} a={0.86} b={0.92} d={`${circlePath(42, 82, 8)} M42 90 L42 106`} />
            </g>
        </g>
    );
}

/* ---------- Quantum Computing: a GHZ circuit ---------- */

const WIRES = [110, 200, 290];

function QuantumVisual({ p, live }) {
    return (
        <g className={live ? 'iv-live' : ''}>
            {WIRES.map((y, i) => (
                <g key={y}>
                    <Label p={p} a={0.02 + i * 0.05} b={0.14 + i * 0.05} x={26} y={y + 9} size={28}>|0⟩</Label>
                    <Ink p={p} a={0.04 + i * 0.06} b={0.3 + i * 0.06} d={`M74 ${y} H 450`} />
                </g>
            ))}

            {/* Signals travelling along the wires once drawn */}
            {live && WIRES.map((y, i) => (
                <circle key={`pulse-${y}`} cx={74} cy={y} r={5} className="iv-pulse" style={{ animationDelay: `${i * 0.35}s` }} />
            ))}

            {/* Hadamard on the first qubit */}
            <Pop p={p} a={0.32} b={0.44}>
                <rect x={120} y={WIRES[0] - 22} width={44} height={44} rx={6} className="iv-gate" />
                <text x={142} y={WIRES[0] + 10} className="iv-text accent" fontSize={30} textAnchor="middle">H</text>
            </Pop>

            {/* CNOT 0 -> 1 and 1 -> 2 */}
            {[[0, 1, 226, 0.44], [1, 2, 306, 0.56]].map(([c, t, x, a]) => (
                <g key={x}>
                    <Ink p={p} a={a} b={a + 0.08} className="accent" d={`M${x} ${WIRES[c]} L${x} ${WIRES[t] + 16}`} />
                    <Pop p={p} a={a} b={a + 0.06}>
                        <circle cx={x} cy={WIRES[c]} r={8} className="iv-dot accent" />
                    </Pop>
                    <Pop p={p} a={a + 0.05} b={a + 0.12}>
                        <path d={`${circlePath(x, WIRES[t], 16)} M${x - 16} ${WIRES[t]} H ${x + 16}`} className="iv-ink accent iv-solid" />
                    </Pop>
                </g>
            ))}

            {/* Measurements */}
            {WIRES.map((y, i) => (
                <Pop key={`m-${y}`} p={p} a={0.7 + i * 0.05} b={0.8 + i * 0.05}>
                    <rect x={372} y={y - 20} width={48} height={40} rx={6} className="iv-gate" />
                    <path d={`M380 ${y + 10} A 16 16 0 0 1 412 ${y + 10}`} className="iv-ink iv-solid" />
                    <g className="iv-needle" style={{ transformOrigin: `396px ${y + 10}px`, animationDelay: `${i * 0.2}s` }}>
                        <path d={`M396 ${y + 10} L406 ${y - 10}`} className="iv-ink iv-solid accent" />
                    </g>
                </Pop>
            ))}

            <Label p={p} a={0.86} b={1} x={240} y={366} size={30} anchor="middle" accent>
                (|000⟩ + |111⟩) / √2
            </Label>
        </g>
    );
}

/* ---------- Optimisation: a linear program ---------- */

const POLY = [[60, 340], [60, 150], [190, 95], [330, 170], [390, 340]];
const OPT = [190, 95];

function OptimisationVisual({ p, live }) {
    const sweep = seg(p, 0.56, 0.9);
    const lx = 112 + (OPT[0] - 112) * sweep;
    const ly = 330 + (OPT[1] - 330) * sweep;
    return (
        <g className={live ? 'iv-live' : ''}>
            {/* Axes */}
            <Ink p={p} a={0} b={0.14} d="M60 360 V 30" />
            <Ink p={p} a={0.06} b={0.2} d="M40 340 H 456" />
            <Label p={p} a={0.12} b={0.22} x={442} y={366} size={24}>x₁</Label>
            <Label p={p} a={0.12} b={0.22} x={30} y={42} size={24}>x₂</Label>

            {/* Constraints */}
            <Ink p={p} a={0.18} b={0.32} d="M40 159 L250 67.5" />
            <Ink p={p} a={0.26} b={0.4} d="M150 73.6 L370 191.4" />
            <Ink p={p} a={0.34} b={0.48} d="M315 130 L402 362" />

            {/* Feasible region */}
            <path
                d={`M${POLY.map(v => v.join(' ')).join(' L')} Z`}
                className="iv-region"
                style={{ opacity: seg(p, 0.44, 0.58) }}
            />

            {/* Objective level line slides until it touches the optimal corner */}
            <g style={{ opacity: seg(p, 0.5, 0.6), transform: `translate(${lx}px, ${ly}px)` }}>
                <path d="M-150 -68 L150 68" className="iv-ink iv-dashed accent" />
            </g>

            <Pop p={p} a={0.9} b={1}>
                <circle cx={OPT[0]} cy={OPT[1]} r={8} className="iv-dot accent" />
            </Pop>
            {live && <path d={circlePath(OPT[0], OPT[1], 14)} className="iv-ink iv-solid accent iv-ping" />}
            <Label p={p} a={0.92} b={1} x={OPT[0] + 16} y={OPT[1] - 14} size={28} accent>x*</Label>

            <Label p={p} a={0.6} b={0.74} x={300} y={60} size={28}>max  cᵀx</Label>
            <Label p={p} a={0.66} b={0.8} x={300} y={94} size={28}>s.t.  Ax ≤ b</Label>
        </g>
    );
}

/* ---------- Statistics & ML: a fit with uncertainty ---------- */

const f = (x) => 270 - 0.3 * (x - 50) - 52 * Math.sin((x - 50) / 52);
const band = (x) => 14 + 0.07 * (x - 60);
const NOISE = [12, -18, 6, 21, -9, -22, 15, -4, 19, -14, 8, -20, 11, -6];
const XS = NOISE.map((_, i) => 74 + i * 24);
const curve = (fn, from = 64, to = 400, step = 8) => {
    const pts = [];
    for (let x = from; x <= to; x += step) pts.push(`${x} ${fn(x).toFixed(1)}`);
    return `M${pts.join(' L')}`;
};
const FIT = curve(f);
const BAND = (() => {
    const upper = [];
    const lower = [];
    for (let x = 64; x <= 400; x += 8) {
        upper.push(`${x} ${(f(x) - band(x)).toFixed(1)}`);
        lower.unshift(`${x} ${(f(x) + band(x)).toFixed(1)}`);
    }
    return `M${upper.join(' L')} L${lower.join(' L')} Z`;
})();
// Predictive density at x = 400, drawn sideways.
const BELL = (() => {
    const mu = f(400);
    const sd = band(400) * 0.9;
    const pts = [];
    for (let y = mu - 3 * sd; y <= mu + 3 * sd; y += 3) {
        pts.push(`${(412 + 44 * Math.exp(-((y - mu) ** 2) / (2 * sd * sd))).toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${pts.join(' L')}`;
})();

function StatisticsVisual({ p, live }) {
    return (
        <g className={live ? 'iv-live' : ''}>
            <Ink p={p} a={0} b={0.12} d="M50 370 V 40" />
            <Ink p={p} a={0.05} b={0.17} d="M34 354 H 466" />

            <path d={BAND} className="iv-region" style={{ opacity: seg(p, 0.6, 0.76) }} />

            {XS.map((x, i) => (
                <circle
                    key={x}
                    cx={x}
                    cy={f(x) + NOISE[i]}
                    r={5}
                    className="iv-dot iv-bob"
                    style={{ opacity: seg(p, 0.14 + i * 0.022, 0.2 + i * 0.022), animationDelay: `${(i % 5) * 0.3}s` }}
                />
            ))}

            <Ink p={p} a={0.46} b={0.7} className="accent" d={FIT} />
            <path d={`M404 ${f(400).toFixed(1)} H 460`} className="iv-ink iv-dashed" style={{ opacity: seg(p, 0.8, 0.86) }} />
            <Ink p={p} a={0.78} b={0.94} className="accent" d={BELL} />

            <Label p={p} a={0.7} b={0.84} x={70} y={64} size={30}>p(y | x, 𝒟)</Label>
            <Label p={p} a={0.8} b={0.94} x={80} y={102} size={26} accent>ŷ = f(x; θ) ± σ(x)</Label>
        </g>
    );
}

export const VISUALS = {
    security: SecurityVisual,
    quantum: QuantumVisual,
    optimisation: OptimisationVisual,
    statistics: StatisticsVisual
};
