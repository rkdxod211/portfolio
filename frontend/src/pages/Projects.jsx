import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Github, ExternalLink, Star, Users } from 'lucide-react';

const mod = (a, n) => ((a % n) + n) % n;
// Signed angle in (-180, 180].
const wrap = (deg) => {
    const d = mod(deg + 180, 360) - 180;
    return d === -180 ? 180 : d;
};

// Projects on a slowly turning ring, like pieces in a gallery. Drag (or swipe,
// trackpad-scroll sideways, use the arrows or ← →) to turn it.
function Carousel({ projects, active, onActiveChange }) {
    const n = projects.length;
    const step = 360 / n;
    const stageRef = useRef(null);
    const ringRef = useRef(null);
    const cardRefs = useRef([]);
    const [size, setSize] = useState({ card: 280, radius: 600 });

    // Motion state lives in a ref; a rAF loop writes transforms directly.
    const m = useRef({ rot: 0, vel: 0, target: 0, dragging: false, lastX: 0, moved: 0, frame: 0 });

    const apply = useCallback(() => {
        const { rot } = m.current;
        if (ringRef.current) {
            ringRef.current.style.transform = `translateZ(${-size.radius}px) rotateY(${rot}deg)`;
        }
        cardRefs.current.forEach((el, i) => {
            if (!el) return;
            const rel = Math.abs(wrap(i * step + rot)) / 180; // 0 front .. 1 back
            el.style.opacity = String(Math.max(0, 1 - rel * 1.5));
            el.style.visibility = rel > 0.62 ? 'hidden' : 'visible';
            el.classList.toggle('is-front', rel < 0.5 / n);
        });
        const idx = mod(Math.round(-rot / step), n);
        onActiveChange(idx);
    }, [n, step, size.radius, onActiveChange]);

    // The loop reads apply through a ref so a resize mid-animation isn't stale.
    const applyRef = useRef(apply);
    applyRef.current = apply;

    const tick = useCallback(() => {
        const apply = applyRef.current;
        const s = m.current;
        s.frame = 0;
        if (!s.dragging) {
            if (Math.abs(s.vel) > 0.08) {
                s.rot += s.vel;
                s.vel *= 0.92;
                s.target = Math.round(s.rot / step) * step;
            } else {
                s.vel = 0;
                const diff = s.target - s.rot;
                if (Math.abs(diff) < 0.02) {
                    s.rot = s.target;
                    apply();
                    return;
                }
                s.rot += diff * 0.12;
            }
        }
        apply();
        s.frame = requestAnimationFrame(tick);
    }, [step]);

    const kick = useCallback(() => {
        if (!m.current.frame) m.current.frame = requestAnimationFrame(tick);
    }, [tick]);

    const goTo = useCallback((idx) => {
        const s = m.current;
        // Shortest way round to card idx.
        const current = Math.round(-s.rot / step);
        const delta = wrap((idx - mod(current, n)) * step) / step;
        s.vel = 0;
        s.target = -(current + Math.round(delta)) * step;
        kick();
    }, [kick, n, step]);

    const nudge = useCallback((dir) => {
        const s = m.current;
        s.vel = 0;
        s.target = Math.round(s.target / step) * step - dir * step;
        kick();
    }, [kick, step]);

    // Size the ring to the stage.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const measure = () => {
            const w = stage.clientWidth;
            const card = Math.round(Math.min(290, Math.max(210, w * 0.6)));
            const gap = card * 0.1;
            const radius = n > 2 ? (card / 2 + gap) / Math.tan(Math.PI / n) : card * 0.9;
            setSize({ card, radius: Math.max(radius, card * 0.9) });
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

    // Sideways trackpad scroll turns the ring; vertical scroll still scrolls the page.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return undefined;
        const onWheel = (e) => {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            const s = m.current;
            s.vel = 0;
            s.rot -= e.deltaX * (step / size.card) * 0.8;
            s.target = Math.round(s.rot / step) * step;
            kick();
        };
        stage.addEventListener('wheel', onWheel, { passive: false });
        return () => stage.removeEventListener('wheel', onWheel);
    }, [kick, step, size.card]);

    // Drag tracking uses window listeners (no pointer capture), so a plain
    // click still reaches the card under the pointer.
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
            const dRot = dx * (step / size.card);
            s.rot += dRot;
            s.vel = s.vel * 0.5 + dRot * 0.5;
        };
        const onUp = () => {
            s.dragging = false;
            stageRef.current?.classList.remove('is-dragging');
            s.target = Math.round(s.rot / step) * step;
            kick();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
    };

    // A click (not the end of a drag): side card -> bring it to the front;
    // front card -> open the repository.
    const onCardClick = (i, project) => {
        if (m.current.moved > 6) return;
        if (i === active) window.open(project.githubLink, '_blank', 'noopener');
        else goTo(i);
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); nudge(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-1); }
    };

    return (
        <div className="carousel">
            <div
                className="carousel-stage"
                ref={stageRef}
                style={{ '--card-w': `${size.card}px` }}
                onPointerDown={onPointerDown}
                onKeyDown={onKeyDown}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Projects. Use the left and right arrow keys to browse."
            >
                <div className="carousel-ring" ref={ringRef}>
                    {projects.map((project, i) => (
                        <div
                            key={project.id}
                            className="carousel-slot"
                            style={{ transform: `rotateY(${i * step}deg) translateZ(${size.radius}px)` }}
                        >
                            <article
                                ref={el => { cardRefs.current[i] = el; }}
                                className="carousel-card"
                                onClick={() => onCardClick(i, project)}
                                aria-hidden={i !== active}
                            >
                                <div className="carousel-thumb" data-name={project.fullName || project.name}>
                                    <img
                                        src={project.thumbnail}
                                        alt=""
                                        draggable={false}
                                        loading="lazy"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                    />
                                </div>
                                <div className="carousel-card-body">
                                    <div className="carousel-card-no">No. {String(i + 1).padStart(2, '0')}</div>
                                    <div className="carousel-card-name">{project.name}</div>
                                    <div className="carousel-card-meta">
                                        {project.language && <span><i className="lang-dot" />{project.language}</span>}
                                        {project.role === 'contributor' && <span><Users size={13} /> {project.owner}</span>}
                                    </div>
                                </div>
                            </article>
                        </div>
                    ))}
                </div>
                <div className="carousel-floor" aria-hidden="true" />
            </div>

            <div className="carousel-controls">
                <button className="carousel-arrow" onClick={() => nudge(-1)} aria-label="Previous project">
                    <ArrowLeft size={20} />
                </button>
                <div className="carousel-ticks" role="tablist" aria-label="Choose a project">
                    {projects.map((project, i) => (
                        <button
                            key={project.id}
                            role="tab"
                            aria-selected={i === active}
                            aria-label={project.name}
                            className={`carousel-tick${i === active ? ' active' : ''}`}
                            onClick={() => goTo(i)}
                        />
                    ))}
                </div>
                <button className="carousel-arrow" onClick={() => nudge(1)} aria-label="Next project">
                    <ArrowRight size={20} />
                </button>
            </div>
        </div>
    );
}

function Placard({ project, index, total }) {
    const contributor = project.role === 'contributor';
    return (
        <div className="placard">
            <div className="placard-head">
                <span className="placard-count">
                    {String(index + 1).padStart(2, '0')}<small> / {String(total).padStart(2, '0')}</small>
                </span>
                <span className={`placard-role${contributor ? ' contributor' : ''}`}>
                    {contributor
                        ? `Contributor · ${project.owner}${project.ownerType === 'Organization' ? ' (org)' : ''}`
                        : 'My project'}
                </span>
            </div>
            <h3 className="placard-name">{project.name}</h3>
            <p className="placard-desc">{project.description || 'No description yet.'}</p>
            <div className="placard-foot">
                <div className="tag-list">
                    {project.language && <span className="tool-chip">{project.language}</span>}
                    {(project.topics || []).slice(0, 3).map(tp => <span key={tp} className="tool-chip">{tp}</span>)}
                    {project.stars > 0 && <span className="tool-chip"><Star size={13} /> {project.stars}</span>}
                </div>
                <div className="placard-links">
                    <a href={project.githubLink} target="_blank" rel="noreferrer" className="placard-btn">
                        <Github size={18} /> GitHub
                    </a>
                    {project.homepage && (
                        <a href={project.homepage} target="_blank" rel="noreferrer" className="placard-btn primary">
                            <ExternalLink size={18} /> Live
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Projects({ database }) {
    const projects = Array.isArray(database.projects) ? database.projects : [];
    const [active, setActive] = useState(0);
    const onActiveChange = useCallback((i) => setActive(prev => (prev === i ? prev : i)), []);

    return (
        <div>
            <h1>PROJECTS</h1>
            {projects.length === 0 ? (
                <p className="projects-empty">No projects to show yet.</p>
            ) : (
                <>
                    <div className="projects-hint">
                        Drag to turn the ring · includes team &amp; organisation repos I've contributed to
                    </div>
                    <Carousel projects={projects} active={active} onActiveChange={onActiveChange} />
                    <Placard key={projects[Math.min(active, projects.length - 1)].id} project={projects[Math.min(active, projects.length - 1)]} index={active} total={projects.length} />
                </>
            )}
        </div>
    );
}
