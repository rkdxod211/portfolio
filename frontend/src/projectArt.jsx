import React, { useId } from 'react';

// Poster art for the Projects gallery: one illustration per known repo, in the
// site's ink-and-blue style, plus a generated pattern for anything new.
// All drawn in a 640 x 400 box.

const INK = '#1d3557';
const ACCENT = '#0479AF';
const PALE = '#dbe9f3';
const WARM = '#f2b84b';
const CORAL = '#e5674f';
const MINT = '#6cc3a0';

// Short descriptions for repos whose GitHub description is empty.
export const BLURBS = {
    'portfolio': 'This site: React front end, Express + Supabase API, and live GitHub sync.',
    'etai-website': 'Landing site for ETAi, which tells you when your Codex task is done.',
    'whattoeat-frontend': 'Dining-hall meal recommendations built around your health goals.',
    'whattoeat-backend': 'FastAPI backend for personalised dining-hall recommendations and meal logging.',
    'soomsoom': 'An anonymous, character-based social app. AI turns your posts into a character card.',
    'madcrime': 'Madison crime incidents, scraped and mapped.'
};

// Live links for repos whose GitHub "Website" field is empty.
export const HOMEPAGES = {
    'etai-website': 'https://etai.studio'
};

function Frame({ bg = '#eef4f9', children, uid }) {
    return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="art" aria-hidden="true">
            <defs>
                <pattern id={`dots${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.3" fill="#c9d7e4" />
                </pattern>
            </defs>
            <rect width="640" height="400" fill={bg} />
            <rect width="640" height="400" fill={`url(#dots${uid})`} />
            {children}
        </svg>
    );
}

const Portfolio = () => (
    <>
        <g transform="translate(110 70)">
            <rect width="420" height="270" rx="18" fill="white" stroke={INK} strokeWidth="4" />
            <path d="M0 44 H420" stroke={INK} strokeWidth="3" />
            {[24, 46, 68].map(x => <circle key={x} cx={x} cy="22" r="7" fill={x === 24 ? CORAL : x === 46 ? WARM : MINT} />)}
            <rect x="96" y="12" width="230" height="20" rx="10" fill={PALE} />
            <text x="40" y="150" fontSize="64" fontWeight="900" fill={INK} fontFamily="'Exo 2', sans-serif">Start with</text>
            <text x="40" y="226" fontSize="64" fontWeight="900" fill={ACCENT} fontFamily="'Exo 2', sans-serif">Why.</text>
            <rect x="200" y="176" width="7" height="56" fill={ACCENT} className="art-blink" />
            <circle cx="340" cy="190" r="40" fill="none" stroke={INK} strokeWidth="3" />
            <ellipse cx="340" cy="190" rx="40" ry="12" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 5" />
            <path d="M340 190 L366 162" stroke={ACCENT} strokeWidth="4" strokeLinecap="round" className="art-spin" style={{ transformOrigin: '340px 190px' }} />
        </g>
    </>
);

const Etai = () => (
    <>
        <circle cx="230" cy="200" r="110" fill="white" stroke={PALE} strokeWidth="22" />
        <circle cx="230" cy="200" r="110" fill="none" stroke={ACCENT} strokeWidth="22" strokeLinecap="round"
            pathLength="100" strokeDasharray="100 100" className="art-ring" transform="rotate(-90 230 200)" />
        <text x="230" y="192" textAnchor="middle" fontSize="22" fontWeight="800" letterSpacing="4" fill="#6b7a8c" fontFamily="'Exo 2', sans-serif">ETA</text>
        <text x="230" y="240" textAnchor="middle" fontSize="54" fontWeight="900" fill={INK} fontFamily="'Exo 2', sans-serif">1.6s</text>
        <g transform="translate(380 110)" fontFamily="'JetBrains Mono', monospace" fontSize="17">
            <rect width="220" height="180" rx="14" fill={INK} />
            {['task #0001', 'load    OK', 'source  OK', 'estimate OK', 'ready   ✓'].map((t, i) => (
                <text key={t} x="20" y={40 + i * 30} fill={i === 4 ? MINT : '#cfe0ee'} className="art-type" style={{ animationDelay: `${i * 0.35}s` }}>{t}</text>
            ))}
        </g>
    </>
);

const Digree = () => {
    const blocks = [[0, 1, 2, ACCENT], [1, 0, 1, WARM], [1, 3, 2, MINT], [2, 1, 2, ACCENT], [3, 0, 1, CORAL], [3, 2, 2, WARM], [4, 1, 1, MINT], [4, 3, 2, ACCENT], [2, 4, 1, CORAL]];
    return (
        <>
            <g transform="translate(110 70)">
                <rect width="420" height="280" rx="16" fill="white" stroke={INK} strokeWidth="4" />
                {['M', 'T', 'W', 'R', 'F'].map((d, i) => (
                    <text key={i} x={42 + i * 84} y="34" textAnchor="middle" fontSize="18" fontWeight="800" fill="#6b7a8c" fontFamily="'Exo 2', sans-serif">{d}</text>
                ))}
                <path d="M0 50 H420" stroke={INK} strokeWidth="3" />
                {[1, 2, 3, 4].map(i => <path key={i} d={`M${i * 84} 50 V280`} stroke={PALE} strokeWidth="2" />)}
                {blocks.map(([day, slot, len, color], k) => (
                    <rect key={k} x={day * 84 + 8} y={58 + slot * 44} width="68" height={len * 44 - 8} rx="8" fill={color} opacity="0.9"
                        className="art-pop" style={{ animationDelay: `${k * 0.12}s` }} />
                ))}
            </g>
            <g transform="translate(500 60) rotate(12)">
                <path d="M-46 0 L0 -22 L46 0 L0 22 Z" fill={INK} />
                <path d="M-26 10 V30 Q0 44 26 30 V10" fill={INK} />
                <path d="M38 4 V34" stroke={WARM} strokeWidth="4" strokeLinecap="round" />
            </g>
        </>
    );
};

const Bowl = ({ x, y, s = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-80 0 H80 A80 70 0 0 1 -80 0 Z" fill="white" stroke={INK} strokeWidth="4" />
        <circle cx="-34" cy="-14" r="22" fill={MINT} />
        <circle cx="4" cy="-22" r="24" fill={WARM} />
        <circle cx="42" cy="-12" r="20" fill={CORAL} />
        <path d="M-90 0 H90" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M-10 -60 Q0 -76 -6 -92 M14 -60 Q24 -76 18 -92" fill="none" stroke="#9aabbd" strokeWidth="3" strokeLinecap="round" className="art-steam" />
    </g>
);

const WhatToEatFrontend = () => (
    <>
        <g transform="translate(200 30)">
            <rect width="190" height="350" rx="30" fill="white" stroke={INK} strokeWidth="5" />
            <rect x="70" y="14" width="50" height="8" rx="4" fill={INK} />
            <Bowl x={95} y={150} s={0.85} />
            {[['Protein', 0.8, ACCENT], ['Carbs', 0.55, WARM], ['Fat', 0.35, CORAL]].map(([n, v, c], i) => (
                <g key={n} transform={`translate(24 ${226 + i * 34})`}>
                    <rect width="142" height="12" rx="6" fill={PALE} />
                    <rect width={142 * v} height="12" rx="6" fill={c} className="art-grow" style={{ animationDelay: `${i * 0.2}s` }} />
                </g>
            ))}
        </g>
        <g transform="translate(430 110) rotate(8)">
            <rect width="150" height="190" rx="18" fill="white" stroke={INK} strokeWidth="4" />
            <circle cx="75" cy="70" r="36" fill={MINT} opacity="0.85" />
            <rect x="24" y="126" width="102" height="12" rx="6" fill={PALE} />
            <rect x="24" y="148" width="70" height="12" rx="6" fill={PALE} />
        </g>
        <path d="M80 200 h70 m-16 -14 l16 14 l-16 14" fill="none" stroke={ACCENT} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="art-nudge" />
    </>
);

const WhatToEatBackend = () => (
    <>
        <g transform="translate(90 90)">
            {[0, 1, 2].map(i => (
                <g key={i} transform={`translate(0 ${i * 76})`}>
                    <rect width="190" height="62" rx="12" fill="white" stroke={INK} strokeWidth="4" />
                    <circle cx="26" cy="31" r="7" fill={MINT} className="art-led" style={{ animationDelay: `${i * 0.4}s` }} />
                    <rect x="48" y="25" width="110" height="12" rx="6" fill={PALE} />
                </g>
            ))}
        </g>
        <path d="M290 200 C 340 200, 340 150, 390 150" fill="none" stroke={ACCENT} strokeWidth="4" strokeDasharray="8 8" className="art-flow" />
        <text x="300" y="132" fontSize="17" fill={INK} fontFamily="'JetBrains Mono', monospace" fontWeight="600">GET /recommend</text>
        <Bowl x={490} y={250} s={1.05} />
    </>
);

const MorrowLab = () => (
    <>
        <circle cx="320" cy="300" r="120" fill={WARM} opacity="0.85" className="art-rise" />
        <path d="M0 300 H640" stroke={INK} strokeWidth="5" />
        <rect x="0" y="302" width="640" height="98" fill="#eef4f9" />
        <path d="M60 260 L150 230 L230 245 L320 180 L410 170 L500 110 L590 90" fill="none" stroke={ACCENT} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
            pathLength="1" strokeDasharray="1 1" className="art-draw" />
        {[[60, 260], [150, 230], [230, 245], [320, 180], [410, 170], [500, 110], [590, 90]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="8" fill="white" stroke={ACCENT} strokeWidth="4" />
        ))}
        {['Plan', 'Study', 'Observe', 'Reflect', 'Adapt'].map((t, i) => (
            <text key={t} x={70 + i * 125} y="355" fontSize="20" fontWeight="800" fill={i === 4 ? ACCENT : INK} fontFamily="'Exo 2', sans-serif">{t}{i < 4 ? ' →' : ''}</text>
        ))}
    </>
);

const Blob = ({ x, y, color, flip }) => (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className="art-bob">
        <path d="M-60 40 C -70 -40, -30 -70, 0 -70 C 40 -70, 70 -40, 60 40 C 50 60, -50 60, -60 40 Z" fill={color} stroke={INK} strokeWidth="4" />
        <rect x="-42" y="-30" width="84" height="26" rx="13" fill={INK} />
        <circle cx="-20" cy="-17" r="6" fill="white" />
        <circle cx="20" cy="-17" r="6" fill="white" />
        <path d="M-12 18 Q0 28 12 18" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </g>
);

const SoomSoom = () => (
    <>
        <Blob x={210} y={250} color={MINT} />
        <Blob x={430} y={260} color={WARM} flip />
        <g transform="translate(120 70)">
            <rect width="150" height="64" rx="20" fill="white" stroke={INK} strokeWidth="4" />
            <path d="M40 64 l-6 22 l26 -22" fill="white" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            {[50, 75, 100].map((cx, i) => <circle key={cx} cx={cx} cy="32" r="6" fill={INK} className="art-dots" style={{ animationDelay: `${i * 0.2}s` }} />)}
        </g>
        <g transform="translate(400 60) rotate(6)">
            <rect width="170" height="84" rx="14" fill="white" stroke={INK} strokeWidth="4" />
            <rect x="16" y="16" width="52" height="52" rx="10" fill={WARM} />
            <rect x="80" y="22" width="70" height="10" rx="5" fill={PALE} />
            <rect x="80" y="42" width="54" height="10" rx="5" fill={PALE} />
        </g>
    </>
);

const LikeLion = () => (
    <>
        <g transform="translate(320 205)">
            {Array.from({ length: 18 }, (_, i) => {
                const a = (i / 18) * Math.PI * 2;
                const a1 = a - 0.17;
                const a2 = a + 0.17;
                return (
                    <path key={i} d={`M${Math.cos(a1) * 92} ${Math.sin(a1) * 92} L${Math.cos(a) * 150} ${Math.sin(a) * 150} L${Math.cos(a2) * 92} ${Math.sin(a2) * 92} Z`}
                        fill={i % 2 ? WARM : '#e89a3c'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
                );
            })}
            <circle r="96" fill="#fbe3b0" stroke={INK} strokeWidth="4" />
            <circle cx="-34" cy="-18" r="9" fill={INK} />
            <circle cx="34" cy="-18" r="9" fill={INK} />
            <path d="M-16 20 L0 34 L16 20 Z" fill={INK} />
            <text y="78" textAnchor="middle" fontSize="34" fontWeight="900" fill={ACCENT} fontFamily="'JetBrains Mono', monospace">&lt;/&gt;</text>
        </g>
    </>
);

const BloodDrive = () => (
    <>
        <g transform="translate(190 200)" className="art-beat">
            <path d="M0 -130 C 40 -70, 90 -20, 90 30 A90 90 0 0 1 -90 30 C -90 -20, -40 -70, 0 -130 Z" fill={CORAL} stroke={INK} strokeWidth="5" />
            <path d="M0 -10 V60 M-35 25 H35" stroke="white" strokeWidth="14" strokeLinecap="round" />
        </g>
        <g transform="translate(340 90)">
            <rect width="240" height="220" rx="16" fill="white" stroke={INK} strokeWidth="4" />
            <path d="M0 46 H240" stroke={INK} strokeWidth="3" />
            {[60, 180].map(x => <path key={x} d={`M${x} -12 V14`} stroke={INK} strokeWidth="6" strokeLinecap="round" />)}
            {Array.from({ length: 12 }, (_, i) => {
                const cx = 36 + (i % 4) * 56;
                const cy = 82 + Math.floor(i / 4) * 52;
                const booked = [1, 4, 6, 9, 11].includes(i);
                return booked
                    ? <path key={i} d={`M${cx - 12} ${cy} l9 9 l17 -18`} fill="none" stroke={CORAL} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    : <circle key={i} cx={cx} cy={cy} r="8" fill={PALE} />;
            })}
        </g>
    </>
);

const Madcrime = () => (
    <>
        <rect width="640" height="400" fill="#f3f6f9" />
        <path d="M-20 -20 H330 C 340 60, 280 120, 200 150 C 120 180, 40 170, -20 200 Z" fill="#cfe3f1" stroke={ACCENT} strokeWidth="3" />
        <path d="M660 420 H360 C 340 340, 400 280, 480 260 C 560 240, 620 250, 660 220 Z" fill="#cfe3f1" stroke={ACCENT} strokeWidth="3" />
        {Array.from({ length: 9 }, (_, i) => (
            <path key={`s${i}`} d={`M${150 + i * 45} 120 L${80 + i * 45} 400`} stroke="#c3d1de" strokeWidth="3" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
            <path key={`a${i}`} d={`M0 ${190 + i * 40} L640 ${110 + i * 40}`} stroke="#c3d1de" strokeWidth="3" />
        ))}
        <path d="M120 330 L560 150" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        {[[250, 230, CORAL], [330, 200, WARM], [395, 190, CORAL], [300, 280, ACCENT], [455, 150, WARM]].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
                <circle r="16" fill={c} opacity="0.3" className="art-ping" style={{ animationDelay: `${i * 0.3}s` }} />
                <path d="M0 0 C -14 -16, -14 -34, 0 -36 C 14 -34, 14 -16, 0 0 Z" fill={c} stroke={INK} strokeWidth="3" />
                <circle cy="-24" r="5" fill="white" />
            </g>
        ))}
    </>
);

// Anything without a hand-made poster: a seeded field of arcs and the initials.
function Generated({ name }) {
    let seed = Array.from(name).reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
    };
    const colors = [ACCENT, WARM, MINT, CORAL, INK];
    const shapes = Array.from({ length: 9 }, (_, i) => ({
        x: 60 + rand() * 520, y: 50 + rand() * 300, r: 30 + rand() * 70, c: colors[i % colors.length], kind: rand()
    }));
    const initials = name.replace(/[^A-Za-z0-9]/g, ' ').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 3).toUpperCase() || name.slice(0, 2).toUpperCase();
    return (
        <>
            {shapes.map((s, i) => s.kind < 0.5
                ? <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity="0.22" />
                : <path key={i} d={`M${s.x - s.r} ${s.y} A${s.r} ${s.r} 0 0 1 ${s.x + s.r} ${s.y}`} fill="none" stroke={s.c} strokeWidth="6" strokeLinecap="round" opacity="0.7" />)}
            <text x="320" y="236" textAnchor="middle" fontSize="120" fontWeight="900" fill={INK} fontFamily="'Exo 2', sans-serif">{initials}</text>
        </>
    );
}

const ART = {
    'portfolio': [Portfolio, '#eaf2f8'],
    'etai-website': [Etai, '#edf3f8'],
    'digree': [Digree, '#eef3f8'],
    'whattoeat-frontend': [WhatToEatFrontend, '#eef6f2'],
    'whattoeat-backend': [WhatToEatBackend, '#eef6f2'],
    'morrowlab': [MorrowLab, '#fbf3e4'],
    'soomsoom': [SoomSoom, '#f1f4fa'],
    'likelion26': [LikeLion, '#fbf3e4'],
    'blood-drive-booking-system': [BloodDrive, '#fbeeea'],
    'madcrime': [Madcrime, '#f3f6f9']
};

export default function ProjectArt({ name }) {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
    const entry = ART[(name || '').toLowerCase()];
    if (!entry) {
        return <Frame uid={uid}><Generated name={name || '?'} /></Frame>;
    }
    const [Art, bg] = entry;
    return <Frame uid={uid} bg={bg}><Art /></Frame>;
}
