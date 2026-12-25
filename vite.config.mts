import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, searchForWorkspaceRoot } from 'vite'
import RubyPlugin from 'vite-plugin-ruby'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// When handy-components is `npm link`ed to a local checkout, compile its source
// instead of its build, so edits there show up straight away (with hot reload) and
// nothing needs rebuilding. Otherwise (e.g. on Heroku) use the published package.
const handyComponentsLink = path.resolve('node_modules/handy-components')
const handyComponentsSource =
  fs.lstatSync(handyComponentsLink, { throwIfNoEntry: false })?.isSymbolicLink() &&
  path.join(fs.realpathSync(handyComponentsLink), 'src')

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
    alias: handyComponentsSource
      ? { 'handy-components': path.join(handyComponentsSource, 'index.js') }
      : {},
    // Use film-manager's copies even when handy-components is `npm link`ed, so there is
    // one React and one react-modal (setAppElement is called on ours). Not change-case:
    // handy-components needs v4, film-manager uses v5.
    dedupe: ['react', 'react-dom', 'react-modal', 'styled-jsx', 'lodash'],
  },
  server: {
    fs: {
      // the linked checkout lives outside this project
      allow: [searchForWorkspaceRoot(process.cwd()), ...(handyComponentsSource ? [handyComponentsSource] : [])],
    },
  },
  build: {
    sourcemap: true,
  },
})
