import { build } from 'vite'

// Build the client first because its output directory contains both staff builds.
for (const [folder, base] of [['client', '/'], ['vendor', '/vendor/'], ['super-admin', '/admin/']]) {
  await build({
    configFile: 'src/' + folder + '/vite.config.js',
    base,
    define: { 'import.meta.env.SAME_ORIGIN_PANELS': 'true' },
    build: { outDir: '../../dist' + base },
  })
}
