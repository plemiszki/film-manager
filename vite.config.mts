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
      // Always emit CSS as an array of rules, as production does. styled-jsx picks its
      // injection mode from the first style it sees, and handy-components' (prebuilt)
      // styles are arrays, so dev-style strings would otherwise be rejected.
      plugins: [['styled-jsx/babel', { optimizeForSpeed: true }]],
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
