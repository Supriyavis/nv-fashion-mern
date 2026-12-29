/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            colors: {
                navy: '#17243A',
                ivory: '#F8F6F2',
                rose: {
                    DEFAULT: '#9F3456',
                    dark: '#822744',
                    light: '#FDF2F5'
                },
                gold: {
                    DEFAULT: '#B88A45',
                    light: '#FBF6EE'
                },
                charcoal: '#242424',
                softgray: '#F1F1F1',
                border: '#E8E4DE',
                success: '#16834A',
                danger: '#D14343',
                winter: {
                    forest: '#244B3C',
                    burgundy: '#702B3A',
                    beige: '#D8C3A5',
                    cream: '#F7F2E8',
                    brown: '#49352B'
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                heading: ['Poppins', 'Inter', 'sans-serif']
            }
        }
    },
    plugins: []
};
