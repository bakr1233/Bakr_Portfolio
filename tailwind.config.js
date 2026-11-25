export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { void: '#05060F', star: '#F4F1E8', foam: '#EAF2FF', sun: '#FFC857', aqua: '#7FDCE6', ink: '#0B1020', acc: 'var(--a)' },
    // serif = display (Big Shoulders, the City of Chicago's typeface), sans = body (Zilla Slab), mono = machine readouts (VT323)
    fontFamily: { serif: ['"Big Shoulders Display"', 'Impact', 'sans-serif'], sans: ['"Zilla Slab"', 'Georgia', 'serif'], mono: ['VT323', 'monospace'] },
  } }
}
