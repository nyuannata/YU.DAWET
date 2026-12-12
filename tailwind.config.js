import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                dawet: {
                    forest: '#174C32',
                    'forest-dark': '#0F3422',
                    pandan: '#287A4B',
                    'pandan-light': '#3E9E66',
                    mint: '#A8D5A2',
                    'mint-light': '#E8F5E5',
                    cream: '#F5F7EF',
                    'cream-dark': '#E9ECE0',
                    sugar: '#8B572A',
                    'sugar-light': '#B2763F',
                },
            },
        },
    },

    plugins: [forms],
};
