import React, { useEffect, useMemo, useState } from 'react';

// Marker drawings for the Interests section, drawn by scroll position.
// Each visual takes `p` (0 = blank, 1 = fully drawn) and `live` (fully drawn
// and on screen: run the small looping animations).

const clamp01 = (v) => Math.min(1, Math.max(0, v));
// Progress of a piece that draws while p goes from a to b.
const seg = (p, a, b) => clamp01((p - a) / (b - a));

// A stroke that draws itself. Hidden outright at 0 so round caps don't leave a dot.
function Ink({ p, a, b, className = '', style, ...rest }) {
    const s = seg(p, a, b);
    return (
        <path
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset={1 - s}
            className={`iv-ink ${className}`}
            style={{ opacity: s > 0 ? 1 : 0, ...style }}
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


/* ---------- Security & Privacy: an AES round, and Shor's period finding ---------- */

// Round 1 of AES-128 on the textbook example (plaintext "Two One Nine Two",
// key "Thats my Kung Fu"), bytes in column-major order. The last state matches
// the published test vector.
const AES_STAGES = [
    ['Input ⊕ K₀', '00 1F 0E 54 3C 4E 08 59 6E 22 1B 0B 47 74 31 1A'],
    ['SubBytes', '63 C0 AB 20 EB 2F 30 CB 9F 93 AF 2B A0 92 C7 A2'],
    ['ShiftRows', '63 2F AF A2 EB 93 C7 20 9F 92 AB CB A0 C0 30 2B'],
    ['MixColumns', 'BA 75 F4 7A 84 A4 8D 32 E8 8D 06 0E 1B 40 7D 5D'],
    ['AddRoundKey', '58 47 08 8B 15 B6 1C BA 59 D4 E2 E8 CD 39 DF CE']
].map(([name, hex]) => ({ name, bytes: hex.split(' ') }));

// Shor for N = 15, a = 7: f(x) = 7^x mod 15 repeats with period r = 4,
// and gcd(7^2 ± 1, 15) gives the factors 3 and 5.
const SHOR = Array.from({ length: 12 }, (_, x) => [1, 7, 4, 13][x % 4]);

function SecurityVisual({ p, live }) {
    // Scroll walks through the round; once drawn it keeps cycling.
    const [tick, setTick] = useState(0);
    useEffect(() => {
        if (!live) return undefined;
        const id = setInterval(() => setTick(t => t + 1), 1100);
        return () => clearInterval(id);
    }, [live]);
    const scrolled = Math.min(4, Math.floor(seg(p, 0.08, 0.6) * 5));
    const stage = live ? (4 + tick) % 5 : scrolled;
    const { bytes } = AES_STAGES[stage];

    return (
        <g className={live ? 'iv-live' : ''}>
            <Label p={p} a={0} b={0.1} x={24} y={30} size={19}>AES-128 · round 1</Label>
            {bytes.map((b, i) => {
                const c = i >> 2;
                const r = i & 3;
                const x = 24 + c * 46;
                const y = 44 + r * 40;
                return (
                    <g key={i} style={{ opacity: seg(p, i * 0.005, 0.05 + i * 0.005) }}>
                        <rect x={x} y={y} width={42} height={35} rx={7} className={`iv-cell${stage === 2 && r > 0 ? ' hot' : ''}`} />
                        <text key={`${stage}-${b}`} x={x + 21} y={y + 23} textAnchor="middle" className="iv-byte">{b}</text>
                    </g>
                );
            })}
            {AES_STAGES.map((st, k) => (
                <g key={st.name} style={{ opacity: seg(p, 0.06 + k * 0.04, 0.14 + k * 0.04) }}>
                    <circle cx={232} cy={58 + k * 31} r={k === stage ? 6 : 4} className={`iv-step${k === stage ? ' on' : k < stage ? ' done' : ''}`} />
                    <text x={248} y={64 + k * 31} className={`iv-step-label${k === stage ? ' on' : ''}`}>{st.name}</text>
                </g>
            ))}
            <path d="M232 64 V 182" className="iv-ink iv-dashed" style={{ opacity: seg(p, 0.1, 0.2) }} />

            <Label p={p} a={0.4} b={0.5} x={24} y={262} size={19}>Shor · f(x) = 7ˣ mod 15</Label>
            <Ink p={p} a={0.42} b={0.52} d="M20 372 H 452" />
            {SHOR.map((v, x) => (
                <rect
                    key={x}
                    x={24 + x * 36}
                    y={372 - v * 6.2}
                    width={24}
                    height={v * 6.2}
                    rx={4}
                    className="iv-bar"
                    style={{ opacity: seg(p, 0.46 + x * 0.025, 0.52 + x * 0.025), animationDelay: `${(x % 4) * 0.22}s` }}
                />
            ))}
            <Ink p={p} a={0.8} b={0.88} className="accent" d="M24 381 V 387 H 156 V 381" />
            <Label p={p} a={0.84} b={0.92} x={168} y={393} size={18} accent>period r = 4</Label>
            <Label p={p} a={0.88} b={1} x={456} y={262} size={19} anchor="end" accent>gcd(7² ± 1, 15) → 3 × 5</Label>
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
                    <Label p={p} a={0.02 + i * 0.05} b={0.14 + i * 0.05} x={26} y={y + 8} size={22}>|0⟩</Label>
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
                <text x={142} y={WIRES[0] + 10} className="iv-text accent" fontSize={24} textAnchor="middle">H</text>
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

            <Label p={p} a={0.86} b={1} x={240} y={366} size={22} anchor="middle" accent>
                (|000⟩ + |111⟩) / √2
            </Label>
        </g>
    );
}

/* ---------- Optimisation: gradient descent on a 3D loss surface ---------- */

const surf = (x, y) => 0.5 * (x * x + y * y)
    - 0.6 * Math.exp(-((x - 0.35) ** 2 + (y - 0.3) ** 2) / 0.1)
    - 0.35 * Math.exp(-((x + 0.5) ** 2 + (y + 0.45) ** 2) / 0.06)
    + 0.06 * Math.sin(4 * x) * Math.cos(4 * y);

const GRID = 16;
const Z_MIN = -0.48;
const Z_MAX = 1.03;
const HEIGHTS = Array.from({ length: GRID + 1 }, (_, i) =>
    Array.from({ length: GRID + 1 }, (_, j) => surf(-1 + (2 * i) / GRID, -1 + (2 * j) / GRID)));

// Plain gradient descent from a corner; it rolls into the global minimum.
const DESCENT = (() => {
    let x = -0.75;
    let y = 0.85;
    const h = 1e-4;
    const pts = [[x, y]];
    for (let k = 0; k < 60; k++) {
        const gx = (surf(x + h, y) - surf(x - h, y)) / (2 * h);
        const gy = (surf(x, y + h) - surf(x, y - h)) / (2 * h);
        x -= 0.06 * gx;
        y -= 0.06 * gy;
        pts.push([x, y]);
    }
    return pts;
})();

const LOW = [4, 121, 175];   // accent: valleys
const HIGH = [234, 243, 249]; // pale: peaks
const mix = (t, shade) => LOW.map((c, k) => Math.round((c + (HIGH[k] - c) * t) * shade));

function useClock(running) {
    const [t, setT] = useState(0);
    useEffect(() => {
        if (!running) return undefined;
        let frame;
        let last = performance.now();
        const loop = (now) => {
            setT(v => v + (now - last) / 1000);
            last = now;
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [running]);
    return t;
}

function OptimisationVisual({ p, live }) {
    const clock = useClock(live);
    const grow = seg(p, 0, 0.5);           // surface rises out of a flat sheet
    const az = -0.75 + p * 0.5 + clock * 0.22;
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const EL = 0.8;

    const project = (x, y, z) => {
        const X = x * ca - y * sa;
        const Y = x * sa + y * ca;
        return [240 + X * 138, 236 + Y * 138 * Math.sin(EL) - (z - 0.25) * grow * 120 * Math.cos(EL), Y];
    };

    const quads = useMemo(() => {
        const pts = HEIGHTS.map((row, i) => row.map((z, j) => project(-1 + (2 * i) / GRID, -1 + (2 * j) / GRID, z)));
        const out = [];
        for (let i = 0; i < GRID; i++) {
            for (let j = 0; j < GRID; j++) {
                const a = pts[i][j];
                const b = pts[i + 1][j];
                const c = pts[i + 1][j + 1];
                const d = pts[i][j + 1];
                const z = (HEIGHTS[i][j] + HEIGHTS[i + 1][j] + HEIGHTS[i + 1][j + 1] + HEIGHTS[i][j + 1]) / 4;
                // Light from the upper left: steeper faces facing away get darker.
                const slope = (HEIGHTS[i + 1][j] - HEIGHTS[i][j]) * ca - (HEIGHTS[i][j + 1] - HEIGHTS[i][j]) * sa;
                const shade = Math.min(1.04, Math.max(0.78, 0.94 - slope * 1.6 * grow));
                const [r, g, bl] = mix((z - Z_MIN) / (Z_MAX - Z_MIN), shade);
                out.push({
                    depth: (a[2] + b[2] + c[2] + d[2]) / 4,
                    d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${c[0].toFixed(1)} ${c[1].toFixed(1)} L${d[0].toFixed(1)} ${d[1].toFixed(1)} Z`,
                    fill: `rgb(${r},${g},${bl})`
                });
            }
        }
        return out.sort((m, n) => m.depth - n.depth);
        // project depends only on az and grow
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [az, grow]);

    const path = DESCENT.map(([x, y]) => project(x, y, surf(x, y) + 0.03));
    const walk = seg(p, 0.55, 0.92);
    const upto = Math.max(1, Math.round(walk * (path.length - 1)));
    const ball = path[upto];
    const trail = `M${path.slice(0, upto + 1).map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')}`;
    const corner = project(-1, -1, Z_MIN);

    return (
        <g className={live ? 'iv-live' : ''}>
            <g style={{ opacity: seg(p, 0.3, 0.45) }}>
                {[[1, -1, Z_MIN, 'x₁'], [-1, 1, Z_MIN, 'x₂'], [-1, -1, Z_MAX, 'f']].map(([x, y, z, name]) => {
                    const e = project(x, y, z);
                    return (
                        <g key={name}>
                            <path d={`M${corner[0]} ${corner[1]} L${e[0]} ${e[1]}`} className="iv-axis" />
                            <text x={e[0] + 6} y={e[1] + 4} className="iv-text" fontSize={18}>{name}</text>
                        </g>
                    );
                })}
            </g>
            <g style={{ opacity: seg(p, 0, 0.15) }}>
                {quads.map((q, k) => <path key={k} d={q.d} fill={q.fill} className="iv-quad" />)}
            </g>
            {walk > 0 && (
                <>
                    <path d={trail} className="iv-trail" />
                    <circle cx={path[0][0]} cy={path[0][1]} r={4} className="iv-dot" />
                    <circle cx={ball[0]} cy={ball[1]} r={8} className="iv-ball" />
                </>
            )}
            {live && <circle cx={ball[0]} cy={ball[1]} r={10} className="iv-ping-ring" />}
            <Label p={p} a={0.6} b={0.75} x={24} y={36} size={21}>θ ← θ − η ∇f(θ)</Label>
            <Label p={p} a={0.88} b={1} x={456} y={36} size={21} anchor="end" accent>θ* = argmin f(θ)</Label>
        </g>
    );
}

/* ---------- Statistics & ML: a neural network and a Bayesian update ---------- */

const LAYERS = [3, 5, 5, 2];
const LAYER_X = [70, 170, 270, 370];
const nodeY = (n, k) => 122 + (k - (n - 1) / 2) * 34;
// Fixed pseudo-random weights in (-1, 1).
const weight = (l, i, j) => {
    const v = Math.sin(l * 91.7 + i * 12.9898 + j * 78.233) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
};
const EDGES = LAYERS.slice(0, -1).flatMap((n, l) =>
    Array.from({ length: n }, (_, i) => Array.from({ length: LAYERS[l + 1] }, (_, j) => ({
        l, w: weight(l, i, j),
        d: `M${LAYER_X[l]} ${nodeY(n, i)} L${LAYER_X[l + 1]} ${nodeY(LAYERS[l + 1], j)}`
    }))).flat());

const gauss = (mu, sd, peak) => (x) => peak * Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
const PRIOR = gauss(220, 85, 42);
const LIKELIHOOD = gauss(300, 46, 62);
const POSTERIOR = gauss(284, 40, 92);
const density = (fn) => {
    const pts = [];
    for (let x = 24; x <= 456; x += 6) pts.push(`${x} ${(372 - fn(x)).toFixed(1)}`);
    return `M${pts.join(' L')}`;
};
const PRIOR_D = density(PRIOR);
const LIKE_D = density(LIKELIHOOD);
const POST_D = density(POSTERIOR);

function StatisticsVisual({ p, live }) {
    return (
        <g className={live ? 'iv-live' : ''}>
            {EDGES.map((e, k) => (
                <g key={k} style={{ opacity: 0.25 + Math.abs(e.w) * 0.6 }}>
                    <Ink
                        p={p}
                        a={0.04 + e.l * 0.1}
                        b={0.18 + e.l * 0.1}
                        className={e.w > 0 ? 'accent' : ''}
                        style={{ strokeWidth: 0.8 + Math.abs(e.w) * 1.8 }}
                        d={e.d}
                    />
                </g>
            ))}
            {LAYERS.map((n, l) => Array.from({ length: n }, (_, k) => (
                <Pop key={`${l}-${k}`} p={p} a={0.02 + l * 0.1} b={0.1 + l * 0.1}>
                    <circle
                        cx={LAYER_X[l]}
                        cy={nodeY(n, k)}
                        r={11}
                        className="iv-neuron"
                        style={{ animationDelay: `${l * 0.28}s` }}
                    />
                </Pop>
            )))}
            <Label p={p} a={0.1} b={0.2} x={LAYER_X[0]} y={46} size={19} anchor="middle">x</Label>
            <Label p={p} a={0.4} b={0.5} x={LAYER_X[3]} y={78} size={19} anchor="middle" accent>ŷ</Label>
            {[0.91, 0.09].map((v, k) => (
                <g key={v} style={{ opacity: seg(p, 0.42, 0.52) }}>
                    <rect x={392} y={nodeY(2, k) - 6} width={v * 60} height={12} rx={4} className="iv-bar" />
                    <text x={398 + v * 60} y={nodeY(2, k) + 5} className="iv-num">{v.toFixed(2)}</text>
                </g>
            ))}

            <Label p={p} a={0.5} b={0.62} x={24} y={248} size={19}>p(θ | 𝒟) ∝ p(𝒟 | θ) · p(θ)</Label>
            <Ink p={p} a={0.5} b={0.6} d="M20 372 H 460" />
            <Ink p={p} a={0.56} b={0.72} className="iv-faint" d={PRIOR_D} />
            <Ink p={p} a={0.64} b={0.8} d={LIKE_D} />
            <path d={`${POST_D} L456 372 L24 372 Z`} className="iv-region" style={{ opacity: seg(p, 0.8, 0.92) }} />
            <Ink p={p} a={0.74} b={0.92} className="accent" d={POST_D} />
            <Label p={p} a={0.64} b={0.74} x={92} y={352} size={17}>prior</Label>
            <Label p={p} a={0.72} b={0.82} x={370} y={318} size={17}>likelihood</Label>
            <Label p={p} a={0.88} b={1} x={284} y={268} size={18} anchor="middle" accent>posterior</Label>
        </g>
    );
}

export const VISUALS = {
    security: SecurityVisual,
    quantum: QuantumVisual,
    optimisation: OptimisationVisual,
    statistics: StatisticsVisual
};
