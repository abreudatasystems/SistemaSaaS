/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                vintage: {
                    black: '#0a0a0a',
                    'black-light': '#1a1a1a',
                    gold: '#d4af37',
                    'gold-light': '#f4d03f',
                    'gold-dark': '#b8941f',
                    cream: '#f5f5dc',
                    'cream-dark': '#e5e5cc',
                    brown: '#3e2723',
                    'brown-light': '#5d4037',
                    'brown-dark': '#2e1a17',
                }
            },
            backgroundImage: {
                'gradient-gold': 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
                'gradient-dark': 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
                'gradient-brown': 'linear-gradient(135deg, #2e1a17 0%, #5d4037 100%)',
            },
            boxShadow: {
                'gold': '0 4px 20px rgba(212, 175, 55, 0.3)',
                'gold-lg': '0 10px 40px rgba(212, 175, 55, 0.4)',
                'inner-gold': 'inset 0 2px 4px rgba(212, 175, 55, 0.1)',
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-down': 'slideDown 0.3s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
            },
        },
    },
    plugins: [],
}
