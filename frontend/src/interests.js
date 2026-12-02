// Areas of interest, shown one at a time in the Interests section.
// `focus`: lead (bold) + rest. `why`: the handwritten question beside the title.
export const INTERESTS = [
    {
        key: 'security',
        short: 'Security',
        title: 'Security & Privacy',
        why: 'Why does a secret stay secret, even against a quantum computer?',
        focus: [
            { lead: 'Cryptography', rest: 'especially post-quantum cryptography' },
            { lead: 'Network security', rest: 'including attacks, defenses, and secure protocols' }
        ]
    },
    {
        key: 'quantum',
        short: 'Quantum',
        title: 'Quantum Computing',
        why: 'Why can amplitudes compute what bits cannot?',
        focus: [
            { lead: 'Quantum algorithms', rest: '' },
            { lead: 'Models of quantum computation', rest: '' }
        ]
    },
    {
        key: 'optimisation',
        short: 'Optimisation',
        title: 'Mathematical Modelling & Optimisation',
        why: 'Why is the best answer so often hiding at a corner?',
        focus: [
            { lead: 'Formulating real-world problems', rest: 'with decision variables, constraints, and objectives' },
            { lead: 'Combinatorial optimisation', rest: 'and efficient algorithms' }
        ]
    },
    {
        key: 'statistics',
        short: 'Statistics & ML',
        title: 'Statistical Modelling & Machine Learning',
        why: 'Why does a model work, and how sure should we be?',
        focus: [
            { lead: 'Mathematical foundations', rest: 'of machine learning' },
            { lead: 'Probabilistic and stochastic modelling', rest: 'for prediction under uncertainty' }
        ]
    }
];
