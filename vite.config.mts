import { defineConfig } from 'vite'
import RubyPlugin from 'vite-plugin-ruby'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

export default defineConfig({
  plugins: [
    RubyPlugin(),
    react(),
    babel({
      include: /\.jsx(?:$|\?)/,
      plugins: ['styled-jsx/babel'],
    }),
  ],
  resolve: {
    // Use film-manager's copies even when handy-components is `npm link`ed, so there is
    // one React and one react-modal (setAppElement is called on ours). Not change-case:
    // handy-components needs v4, film-manager uses v5.
    dedupe: ['react', 'react-dom', 'react-modal', 'styled-jsx', 'lodash'],
  },
  build: {
    sourcemap: true,
  },
})
