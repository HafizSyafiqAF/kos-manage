/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F5F0',
        linen: '#F2EFE9',
        ivory: '#FFFFFF',
        sand: '#EFECE4',
        hoverbg: '#FAF8F4',
        hairline: {
          DEFAULT: '#E6E2D8',
          strong: '#D6D0C4',
        },
        ink: {
          DEFAULT: '#1C1917',
          secondary: '#44403C',
          muted: '#6B655E',
          faint: '#9A938A',
        },
        accent: {
          DEFAULT: '#B85A3A',
          hover: '#9E4A2E',
          soft: '#F7EAE5',
          border: '#E8C9BD',
        },
        sage: {
          DEFAULT: '#2F6F4E',
          soft: '#EDF5F0',
          border: '#CDE3D5',
        },
        ochre: {
          DEFAULT: '#B7791F',
          soft: '#FBF4E6',
          border: '#EEDCB8',
        },
        crimson: {
          DEFAULT: '#B83A3A',
          soft: '#FBECEC',
          border: '#EBC8C8',
        },
        stonebadge: {
          DEFAULT: '#57534E',
          soft: '#F0EDE6',
          border: '#DED9CE',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        whisper: '0 2px 10px rgba(28, 25, 23, 0.03)',
        cardhover: '0 6px 20px rgba(28, 25, 23, 0.06)',
        popover: '0 12px 32px rgba(28, 25, 23, 0.08)',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
