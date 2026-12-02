import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { INTERESTS } from '../interests';
import { VISUALS } from '../components/InterestVisuals';

const N = INTERESTS.length;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// The section is N screens tall with a sticky stage. Scroll position is
// tracked as `t`: 0 when the section's top is one screen below the viewport,
// i + 1 when interest i fills the screen (its snap point).
function useScrollT(sectionRef) {
    const [t, setT] = useState(0);
    useEffect(() => {
        const section = sectionRef.current;
        const container = section?.closest('.scroll-container');
        if (!container) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const vh = container.clientHeight || 1;
            const next = (container.scrollTop - section.offsetTop + vh) / vh;
            setT(Math.round(clamp(next, -1, N + 1) * 500) / 500);
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        container.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            container.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, [sectionRef]);
    return t;
}

// Letters rise into place one after another; remounted for each interest.
function KineticTitle({ text }) {
    let i = 0;
    const words = text.split(' ');
    return (
        <h2 className="int-title" aria-label={text}>
            {words.map((word, w) => (
                <React.Fragment key={w}>
                    <span className="int-word" aria-hidden="true">
                        {Array.from(word).map((ch, c) => (
                            <span key={c} className="int-letter" style={{ '--i': i++ }}>{ch}</span>
                        ))}
                    </span>
                    {w < words.length - 1 && ' '}
                </React.Fragment>
            ))}
        </h2>
    );
}

// The path on the left: drawn as you scroll, with a dot riding its tip.
// Its three segments are mirror images, so the nodes sit at equal lengths.
const NODES = [[30, 40], [90, 220], [30, 400], [90, 580]];
const RAIL = 'M30 40 C30 130, 90 130, 90 220 C90 310, 30 310, 30 400 C30 490, 90 490, 90 580';

function Rail({ t, active, onJump }) {
    const pathRef = useRef(null);
    const [len, setLen] = useState(0);
    const [tip, setTip] = useState(NODES[0]);
    const progress = clamp((t - 1) / (N - 1), 0, 1);

    useLayoutEffect(() => {
        if (pathRef.current) setLen(pathRef.current.getTotalLength());
    }, []);

    useLayoutEffect(() => {
        if (!len || !pathRef.current) return;
        const pt = pathRef.current.getPointAtLength(len * progress);
        setTip([pt.x, pt.y]);
    }, [len, progress]);

    return (
        <svg className="int-rail" viewBox="0 0 230 620" aria-hidden="false">
            <path d={RAIL} className="int-rail-track" />
            <path
                ref={pathRef}
                d={RAIL}
                className="int-rail-ink"
                style={len ? { strokeDasharray: len, strokeDashoffset: len * (1 - progress) } : { opacity: 0 }}
            />
            {NODES.map(([x, y], i) => {
                const reached = t - 1 >= i - 0.02;
                return (
                    <g
                        key={i}
                        className={`int-node${reached ? ' reached' : ''}${active === i ? ' current' : ''}`}
                        onClick={() => onJump(i)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Go to ${INTERESTS[i].title}`}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onJump(i); } }}
                    >
                        <circle cx={x} cy={y} r={20} className="int-node-hit" />
                        <circle cx={x} cy={y} r={9} className="int-node-dot" />
                        <text x={x + 26} y={y - 4} className="int-node-num">0{i + 1}</text>
                        <text x={x + 26} y={y + 16} className="int-node-label">{INTERESTS[i].short}</text>
                    </g>
                );
            })}
            <circle cx={tip[0]} cy={tip[1]} r={6} className="int-rail-tip" />
            <circle cx={tip[0]} cy={tip[1]} r={14} className="int-rail-halo" />
        </svg>
    );
}

export default function Interests() {
    const sectionRef = useRef(null);
    const t = useScrollT(sectionRef);
    const still = reducedMotion();
    const active = clamp(Math.round(t - 1), 0, N - 1);
    const item = INTERESTS[active];

    const jumpTo = (i) => {
        const section = sectionRef.current;
        const container = section?.closest('.scroll-container');
        if (!container) return;
        container.scrollTo({ top: section.offsetTop + i * container.clientHeight, behavior: 'smooth' });
    };

    const marquee = INTERESTS.map(x => x.title.toUpperCase()).join('  ·  ');

    return (
        <section className="page-section interests-section" ref={sectionRef} style={{ '--n': N }}>
            {/* One snap point per interest */}
            {INTERESTS.map((x, i) => (
                <div key={x.key} className="int-snap" style={{ top: `${i * 100}vh` }} />
            ))}

            <div className="int-stage">
                <div
                    className="int-marquee"
                    aria-hidden="true"
                    style={{ transform: `translateX(${-4 - t * 4}%)` }}
                >
                    {marquee}  ·  {marquee}  ·  {marquee}
                </div>

                <h1 className="int-heading">INTERESTS</h1>

                <div className="int-grid">
                    <Rail t={t} active={active} onJump={jumpTo} />

                    <div className="int-copy" key={item.key}>
                        <div className="int-index" aria-hidden="true">
                            <span>0{active + 1}</span>
                            <small>/ 0{N}</small>
                        </div>
                        <KineticTitle text={item.title} />
                        <p className="int-why">{item.why}</p>
                        <ul className="int-focus">
                            {item.focus.map((f, k) => (
                                <li key={f.lead} style={{ '--k': k }}>
                                    <span className="int-focus-lead">{f.lead}</span>
                                    {f.rest && <span className="int-focus-rest">{f.rest}</span>}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="int-visual" aria-hidden="true">
                        <svg viewBox="0 0 480 400" className="int-visual-svg">
                            {INTERESTS.map((x, i) => {
                                const Visual = VISUALS[x.key];
                                const d = t - (i + 1); // < 0: still coming, > 0: already passed
                                const opacity = clamp(1 - (Math.abs(d) - 0.15) / 0.5, 0, 1);
                                if (opacity <= 0) return null;
                                const p = still ? 1 : clamp((t - i - 0.35) / 0.65, 0, 1);
                                return (
                                    <g
                                        key={x.key}
                                        className="int-visual-layer"
                                        style={{ opacity, transform: `translateY(${d * -60}px) scale(${1 - Math.abs(d) * 0.08})` }}
                                    >
                                        <Visual p={p} live={!still && p >= 1 && Math.abs(d) < 0.15} />
                                    </g>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                <div className="int-hint" style={{ opacity: active === N - 1 ? 0 : 1 }} aria-hidden="true">
                    scroll <span>↓</span>
                </div>
            </div>
        </section>
    );
}
