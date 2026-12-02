import React, { useEffect, useRef, useState } from 'react';

// Loading screen: the site is a qubit in superposition of |loading⟩ and
// |ready⟩. The state vector precesses and tilts toward |ready⟩ as data
// arrives; once everything is in, it is "measured", collapses to |ready⟩,
// and the screen wipes away.

const CAPTIONS = [
    'factoring n = p · q',
    'reducing lattice bases',
    'entangling qubits',
    'relaxing the constraints',
    'sampling the posterior',
    'asking why'
];

const MIN_MS = 1100;   // shortest time on screen, so it doesn't just flash
const COLLAPSE_MS = 650;
const WIPE_MS = 750;

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const R = 82; // sphere radius in the SVG

export default function Loader({ progress, ready, onDone }) {
    const [shown, setShown] = useState(0);     // smoothed progress 0..1
    const [phi, setPhi] = useState(0);         // precession angle
    const [phase, setPhase] = useState('loading'); // loading | collapse | exit
    const [caption, setCaption] = useState(0);
    const [collapseK, setCollapseK] = useState(0); // 0..1 through the collapse
    const collapseAt = useRef(0);
    const start = useRef(performance.now());
    const live = useRef({ progress, ready });
    live.current = { progress, ready };
    const still = reducedMotion();

    // Animation loop: ease the shown progress toward the real one (creeping
    // forward a little so it never looks stuck) and spin the state vector.
    useEffect(() => {
        let frame;
        const loop = () => {
            const { progress: target, ready: isReady } = live.current;
            setShown(s => {
                const goal = isReady ? 1 : Math.min(0.92, Math.max(target, s + 0.0015));
                const next = s + (goal - s) * 0.08;
                return goal - next < 0.002 ? goal : next;
            });
            if (!still) setPhi(a => a + 0.045);
            if (collapseAt.current) setCollapseK(Math.min(1, (performance.now() - collapseAt.current) / 420));
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [still]);

    useEffect(() => {
        if (phase !== 'loading') return undefined;
        const id = setInterval(() => setCaption(c => (c + 1) % CAPTIONS.length), 900);
        return () => clearInterval(id);
    }, [phase]);

    // Ready and fully drawn: measure, then wipe away. Scheduled once; the
    // timers are only cleared if the loader unmounts.
    const timers = useRef([]);
    const doneRef = useRef(onDone);
    doneRef.current = onDone;
    const finished = ready && shown >= 1;
    useEffect(() => {
        if (!finished || timers.current.length) return;
        const wait = Math.max(0, MIN_MS - (performance.now() - start.current));
        timers.current = [
            setTimeout(() => { collapseAt.current = performance.now(); setPhase('collapse'); }, wait),
            setTimeout(() => setPhase('exit'), wait + (still ? 100 : COLLAPSE_MS)),
            setTimeout(() => doneRef.current(), wait + (still ? 300 : COLLAPSE_MS + WIPE_MS))
        ];
    }, [finished, still]);
    useEffect(() => {
        const pending = timers;
        return () => pending.current.forEach(clearTimeout);
    }, []);

    // Polar angle from |ready⟩ (top): π when nothing is loaded, 0 when done.
    // A little wobble keeps it looking like a live quantum state.
    const collapsed = phase !== 'loading';
    // On measurement it snaps to the pole with a small overshoot (ease-out-back).
    const liveTheta = Math.PI * (1 - shown * 0.85) + Math.sin(phi * 1.7) * 0.12;
    const k = still ? 1 : collapseK;
    const back = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
    const theta = collapsed ? liveTheta * (1 - back) : liveTheta;
    const tipX = R * Math.sin(theta) * Math.cos(phi);
    const tipY = -R * Math.cos(theta) + R * 0.28 * Math.sin(theta) * Math.sin(phi);
    const depth = Math.sin(theta) * Math.sin(phi); // > 0: in front of the sphere
    const alpha = Math.abs(Math.sin(theta / 2));  // amplitude of |loading⟩
    const beta = Math.abs(Math.cos(theta / 2));   // amplitude of |ready⟩

    return (
        <div className={`loader loader-${phase}`} role="status" aria-live="polite" aria-label="Loading">
            <div className="loader-inner">
                <svg className="loader-sphere" viewBox="-130 -125 260 250" aria-hidden="true">
                    <circle r={R} className="loader-sphere-outline" />
                    <ellipse rx={R} ry={R * 0.28} className="loader-equator-back" />
                    <path d={`M${-R} 0 A ${R} ${R * 0.28} 0 0 0 ${R} 0`} className="loader-equator-front" />
                    <path d={`M0 ${-R - 8} V ${R + 8}`} className="loader-axis" />
                    <text y={-R - 16} className="loader-ket" textAnchor="middle">|ready⟩</text>
                    <text y={R + 34} className="loader-ket" textAnchor="middle">|loading⟩</text>

                    {/* Shadow of the tip on the equator plane */}
                    <circle cx={tipX} cy={R * 0.28 * Math.sin(phi) * Math.sin(theta)} r={3} className="loader-shadow" />
                    <path d={`M0 0 L${tipX} ${tipY}`} className="loader-vector" />
                    <circle cx={tipX} cy={tipY} r={7 + depth * 2} className="loader-tip" />
                    {collapsed && <circle cx={0} cy={-R} r={10} className="loader-flash" />}
                </svg>

                <div className="loader-eq" aria-hidden="true">
                    {collapsed ? (
                        <>|site⟩ = <span className="loader-accent">|ready⟩</span></>
                    ) : (
                        <>
                            |site⟩ = <span className="loader-amp">{alpha.toFixed(2)}</span>|loading⟩
                            {' + '}
                            <span className="loader-amp accent">{beta.toFixed(2)}</span>|ready⟩
                        </>
                    )}
                </div>

                <svg className="loader-progress" viewBox="0 0 320 24" aria-hidden="true">
                    <path d="M4 14 C 40 6, 70 20, 110 12 S 190 6, 230 14 S 290 18, 316 10" className="loader-progress-track" />
                    <path
                        d="M4 14 C 40 6, 70 20, 110 12 S 190 6, 230 14 S 290 18, 316 10"
                        className="loader-progress-ink"
                        pathLength="1"
                        strokeDasharray="1 1"
                        strokeDashoffset={1 - shown}
                        style={{ opacity: shown > 0.005 ? 1 : 0 }}
                    />
                </svg>

                <div className="loader-caption">
                    {collapsed ? 'measured. collapsing…' : `${CAPTIONS[caption]}…`}
                    <span className="loader-pct">{Math.round(shown * 100)}%</span>
                </div>
            </div>
        </div>
    );
}
