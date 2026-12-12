import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build works at seanorioque.github.io/portfolio/ or any other path.
export default defineConfig({ base: './', plugins: [react()] });
