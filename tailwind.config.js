/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB', // blue-600
          dark: '#3B82F6',    // blue-500
        },
        background: {
          light: '#FFFFFF',
          dark: '#0F172A',    // slate-900
        },
        surface: {
          light: '#F8FAFC',   // slate-50
          dark: '#1E293B',    // slate-800
        },
        text: {
          primary: {
            light: '#1E293B', // slate-800
            dark: '#F1F5F9',  // slate-100
          },
          secondary: {
            light: '#64748B', // slate-500
            dark: '#94A3B8',  // slate-400
          }
        },
        success: '#22C55E',   // green-500
        warning: '#F59E0B',   // amber-500
        error: '#EF4444',     // red-500
      },
    },
  },
  plugins: [],
}
