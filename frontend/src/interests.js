// Areas of interest, shown one at a time in the Interests section.
// `focus`: the specific areas within each field. `why`: the handwritten question beside the title.
export const INTERESTS = [
    {
        key: 'security',
        short: 'Security',
        title: 'Security & Privacy',
        why: 'Why does a secret stay secret, even against a quantum computer?',
        focus: [
            'Post-quantum cryptography',
            'Network attacks, defenses & secure protocols'
        ]
    },
    {
        key: 'quantum',
        short: 'Quantum',
        title: 'Quantum Computing',
        why: 'Why can amplitudes compute what bits cannot?',
        focus: [
            'Quantum algorithms',
            'Models of quantum computation'
        ]
    },
    {
        key: 'optimisation',
        short: 'Optimisation',
        title: 'Mathematical Modelling & Optimisation',
        why: 'Where is the lowest point, and how fast can we get there?',
        focus: [
            'Turning real-world problems into variables, constraints & objectives',
            'Combinatorial optimisation & efficient algorithms'
        ]
    },
    {
        key: 'statistics',
        short: 'Statistics & ML',
        title: 'Statistical Modelling & Machine Learning',
        why: 'Why does a model work, and how sure should we be?',
        focus: [
            'Mathematical foundations of machine learning',
            'Probabilistic & stochastic modelling under uncertainty'
        ]
    }
];
