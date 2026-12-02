import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import ProjectArt, { BLURBS, HOMEPAGES } from '../projectArt';

const mod = (a, n) => ((a % n) + n) % n;
const pad = (i) => String(i).padStart(2, '0');
const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Letters slide up into place; remounted for each project.
function KineticName({ text }) {
    return (
        <h3 className="pg-name" aria-label={text}>
            <span aria-hidden="true">
                {Array.from(text).map((ch, i) => (
                    <span key={i} className="pg-letter" style={{ '--i': i }}>{ch === ' ' ? ' ' : ch}</span>
                ))}
            </span>
        </h3>
    );
}

// Full-screen gallery: a row of posters with the current one in the centre.
// Drag, swipe, trackpad-scroll sideways, or use ← → (Enter opens the repo).
// `pos` is the slide position (float); posters are placed relative to it.
export default function Projects({ database }) {
    const projects = Array.isArray(database.projects) ? database.projects : [];
    const n = projects.length;
    const [active, setActive] = useState(0);
    const stageRef = useRef(null);
    const posterRefs = useRef([]);
    const cursorRef = useRef(null);
    const [spacing, setSpacing] = useState(600);
    const m = useRef({ pos: 0, vel: 0, target: 0, dragging: false, lastX: 0, moved: 0, frame: 0 });

    // Loop round only when there are enough posters to hide the seam.
    const loop = n >= 5;

    const apply = useCallback(() => {
        const s = m.current;
        const skew = Math.max(-8, Math.min(8, s.vel * -60));
        posterRefs.current.forEach((el, i) => {
            if (!el) return;
            let d = i - s.pos;
            if (loop) d = mod(d + n / 2, n) - n / 2;
            const ad = Math.abs(d);
            const scale = 1 - Math.min(ad, 1.6) * 0.2;
            el.style.transform = `translate(-50%, -50%) translateX(${d * spacing}px) scale(${scale}) skewX(${skew}deg)`;
            el.style.opacity = String(Math.max(0, 1 - Math.max(0, ad - 0.3) * 0.6));
            el.style.zIndex = String(100 - Math.round(ad * 10));
            el.style.visibility = ad > 2.6 ? 'hidden' : 'visible';
            el.style.setProperty('--d', d.toFixed(3));
            el.classList.toggle('is-current', ad < 0.5);
        });
        const idx = mod(Math.round(s.pos), n || 1);
        setActive(prev => (prev === idx ? prev : idx));
    }, [loop, n, spacing]);

    const applyRef = useRef(apply);
    applyRef.current = apply;

    const tick = useCallback(() => {
        const s = m.current;
        s.frame = 0;
        if (!s.dragging) {
            if (Math.abs(s.vel) > 0.002) {
                s.pos += s.vel;
                s.vel *= 0.9;
                s.target = Math.round(s.pos);
            } else {
                s.vel = 0;
                const diff = s.target - s.pos;
                if (Math.abs(diff) < 0.0005) {
                    s.pos = s.target;
                    applyRef.current();
                    return;
                }
                s.pos += diff * 0.12;
            }
            if (!loop) {
                s.pos = Math.max(-0.3, Math.min(n - 0.7, s.pos));
                s.target = Math.max(0, Math.min(n - 1, s.target));
            }
        } else {
            s.vel *= 0.85; // velocity fades while held still, so the skew relaxes
        }
        applyRef.current();
        s.frame = requestAnimationFrame(tick);
    }, [loop, n]);

    const kick = useCallback(() => {
        if (!m.current.frame) m.current.frame = requestAnimationFrame(tick);
    }, [tick]);

    const go = useCallback((delta) => {
        const s = m.current;
        s.vel = 0;
        s.target = Math.round(s.target) + delta;
        if (!loop) s.target = Math.max(0, Math.min(n - 1, s.target));
        if (reducedMotion()) s.pos = s.target;
        kick();
    }, [kick, loop, n]);

    const goTo = useCallback((i) => {
        const s = m.current;
        let delta = i - mod(Math.round(s.target), n);
        if (loop && Math.abs(delta) > n / 2) delta -= Math.sign(delta) * n;
        go(delta);
    }, [go, loop, n]);

    // Poster spacing follows the stage size.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const measure = () => {
            const poster = posterRefs.current.find(Boolean);
            const w = poster ? poster.offsetWidth : stage.clientWidth * 0.5;
            setSpacing(w * (stage.clientWidth < 700 ? 0.96 : 1.04));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(stage);
        return () => ro.disconnect();
    }, [n]);

    useEffect(() => { apply(); }, [apply]);
    useEffect(() => {
        const motion = m;
        return () => cancelAnimationFrame(motion.current.frame);
    }, []);

    // Sideways trackpad scrolling moves the row; vertical scroll still scrolls the page.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const onWheel = (e) => {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            const s = m.current;
            s.pos += e.deltaX / spacing;
            s.vel = 0;
            s.target = Math.round(s.pos);
            kick();
        };
        stage.addEventListener('wheel', onWheel, { passive: false });
        return () => stage.removeEventListener('wheel', onWheel);
    }, [kick, spacing]);

    // Window listeners instead of pointer capture, so a plain click still reaches the poster.
    const onPointerDown = (e) => {
        if (e.button !== 0) return;
        const s = m.current;
        s.dragging = true;
        s.lastX = e.clientX;
        s.moved = 0;
        s.vel = 0;
        kick();
        const onMove = (ev) => {
            const dx = ev.clientX - s.lastX;
            s.lastX = ev.clientX;
            s.moved += Math.abs(dx);
            if (s.moved > 6) stageRef.current?.classList.add('is-dragging');
            const dPos = -dx / spacing;
            s.pos += dPos;
            s.vel = s.vel * 0.4 + dPos * 0.6;
        };
        const onUp = () => {
            s.dragging = false;
            stageRef.current?.classList.remove('is-dragging');
            s.target = Math.round(s.pos + s.vel * 6);
            s.vel = 0;
            kick();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
    };

    const open = (project) => window.open(project.githubLink, '_blank', 'noopener');

    const onPosterClick = (i, project) => {
        if (m.current.moved > 6) return;
        if (i === active) open(project);
        else goTo(i);
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
        if (e.key === 'Enter' && projects[active]) open(projects[active]);
    };

    // Round cursor that follows the mouse over the stage.
    const onPointerMoveCursor = (e) => {
        const el = cursorRef.current;
        const stage = stageRef.current;
        if (!el || !stage || e.pointerType !== 'mouse') return;
        const r = stage.getBoundingClientRect();
        el.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    };

    if (n === 0) {
        return (
            <div className="pg">
                <div className="pg-head"><h1>PROJECTS</h1></div>
                <p className="projects-empty">No projects to show yet.</p>
            </div>
        );
    }

    const current = projects[Math.min(active, n - 1)];
    const blurb = current.description || BLURBS[current.name.toLowerCase()] || '';
    const year = current.pushedAt ? new Date(current.pushedAt).getFullYear() : null;
    const homepage = current.homepage || HOMEPAGES[current.name.toLowerCase()] || '';

    return (
        <div className="pg">
            <div className="pg-head">
                <h1>PROJECTS</h1>
                <div className="pg-count" aria-live="polite">
                    (<span key={active} className="pg-count-num">{pad(active + 1)}</span> / {pad(n)})
                </div>
            </div>

            <div
                className="pg-stage"
                ref={stageRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMoveCursor}
                onKeyDown={onKeyDown}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Projects. Left and right arrow keys browse, Enter opens the project."
            >
                {projects.map((project, i) => (
                    <div
                        key={project.id}
                        ref={el => { posterRefs.current[i] = el; }}
                        className="pg-poster"
                        onClick={() => onPosterClick(i, project)}
                        aria-hidden={i !== active}
                    >
                        <div className="pg-art">
                            <ProjectArt name={project.name} />
                        </div>
                        <span className="pg-tag">({pad(i + 1)})</span>
                    </div>
                ))}
                <div className="pg-cursor" ref={cursorRef} aria-hidden="true">
                    <ArrowLeft size={14} /><ArrowRight size={14} />
                </div>
            </div>

            <div className="pg-info" key={current.id}>
                <div className="pg-info-main">
                    <KineticName text={current.name} />
                    {blurb && <p className="pg-desc">{blurb}</p>}
                </div>
                <div className="pg-info-side">
                    <dl className="pg-meta">
                        {current.language && (<><dt>Stack</dt><dd>{current.language}</dd></>)}
                        {year && (<><dt>Updated</dt><dd>{year}</dd></>)}
                    </dl>
                    <div className="pg-links">
                        <a href={current.githubLink} target="_blank" rel="noreferrer" className="pg-link">
                            GitHub <ArrowUpRight size={18} />
                        </a>
                        {homepage && (
                            <a href={homepage} target="_blank" rel="noreferrer" className="pg-link primary">
                                Live <ArrowUpRight size={18} />
                            </a>
                        )}
                    </div>
                </div>
            </div>

            <div className="pg-foot">
                <button className="pg-arrow" onClick={() => go(-1)} aria-label="Previous project"><ArrowLeft size={18} /></button>
                <div className="pg-progress" aria-hidden="true">
                    <span style={{ width: `${((active + 1) / n) * 100}%` }} />
                </div>
                <button className="pg-arrow" onClick={() => go(1)} aria-label="Next project"><ArrowRight size={18} /></button>
            </div>
        </div>
    );
}
