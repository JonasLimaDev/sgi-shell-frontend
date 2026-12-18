// sgi-shell-frontend/nuxt.config.ts
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'


const currentDir = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)


// Ignora LOCAL_LAYERS automaticamente em ambientes de CI (ex.: GitHub Actions define CI=true)
const localLayers = new Set<string>(
  process.env.CI
    ? []
    : (process.env.LOCAL_LAYERS || '')
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
)

interface LayerEntry {
  slug: string
  pkgName: string
  localDir: string
}

const CORE_LAYER: LayerEntry = {
  slug: 'core',
  pkgName: '@jonaslimadev/sgi-core-frontend',
  localDir: '../sgi-core-frontend',
}

// Deixe vazio por enquanto; adicione cada módulo real aqui quando estiver pronto
const DOMAIN_LAYERS: LayerEntry[] = [
  {
    slug: 'gerencia-estacionamento',
    pkgName: '@jonaslimadev/gerencia-estacionamento',
    localDir: '../gerencia-estacionamento',
  },
]

function resolveLayerExtend(layer: LayerEntry): string {
  if (localLayers.has(layer.slug)) {
    const resolvedLocal = join(currentDir, layer.localDir)
    if (!existsSync(resolvedLocal)) {
      throw new Error(
        `LOCAL_LAYERS inclui "${layer.slug}", mas a pasta não foi encontrada em: ${resolvedLocal}`,
      )
    }
    return resolvedLocal
  }
  return layer.pkgName
}

function resolveLayerDir(layer: LayerEntry): string {
  if (localLayers.has(layer.slug)) {
    return join(currentDir, layer.localDir)
  }
  try {
    return dirname(require.resolve(layer.pkgName))
  } catch {
    return join(currentDir, 'node_modules', layer.pkgName)
  }
}

const toCssPath = (filePath: string) => filePath.replace(/\\/g, '/')

export default defineNuxtConfig({
  $meta: {
    name: 'shell',
  },

  // Ordem de prioridade: domínios primeiro, Core por último (fallback)
  extends: [
    ...DOMAIN_LAYERS.map(resolveLayerExtend),
    resolveLayerExtend(CORE_LAYER),
  ],

  // Substitui a entrada CSS direta do Core por um ponto único com @source do Shell e futuros módulos
 modules: [
    (_, nuxt) => {
      const coreCssPattern = /sgi-core-frontend[\\/]app[\\/]assets[\\/]css[\\/]main\.css$/
      nuxt.options.css = nuxt.options.css.filter(entry => !coreCssPattern.test(entry))

      const coreDir = resolveLayerDir(CORE_LAYER)
      const moduleDirs = DOMAIN_LAYERS.map(resolveLayerDir)
      const shellCssPath = join(currentDir, 'app/assets/css/shell.css')

      // Todos os @import antes dos @source para manter o CSS válido
     const cssLines = [
        `@import "${toCssPath(join(coreDir, 'app/assets/css/main.css'))}";`,
        ...(existsSync(shellCssPath) ? [`@import "${toCssPath(shellCssPath)}";`] : []),
        `@source "${toCssPath(join(coreDir, 'app'))}";`,
        ...moduleDirs.map(dir => `@source "${toCssPath(join(dir, 'app'))}";`),
        `@source "${toCssPath(join(currentDir, 'app'))}";`,
      ]

      const cssFilename = 'sgi-shell-tailwind.css'
      const cssContents = `${cssLines.join('\n')}\n`

      nuxt.options.build.templates.push({
        filename: cssFilename,
        write: true,
        getContents: () => cssContents,
      })

      nuxt.options.css.push(join(nuxt.options.buildDir, cssFilename))
    },
  ],

vite: {
    resolve: {
      dedupe: ['vue', 'vue-router', 'pinia'],
    },
    ssr: {
      noExternal: ['pinia'],
    },
    server: {
      fs: {
        allow: [
          currentDir,
          ...[...DOMAIN_LAYERS, CORE_LAYER]
            .filter(layer => localLayers.has(layer.slug))
            .map(layer => join(currentDir, layer.localDir)),
        ],
      },
    },
  },

runtimeConfig: {
    public: {
      ssoApiBase: process.env.NUXT_PUBLIC_SSO_API_BASE || 'http://localhost:8000',
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      loginPath: process.env.NUXT_PUBLIC_LOGIN_PATH || '/login',
      registerPath: process.env.NUXT_PUBLIC_REGISTER_PATH || '/register',
      // Exemplo ao adicionar APIs de módulos futuros:
      // estoqueApiBase: process.env.NUXT_PUBLIC_ESTOQUE_API_BASE || 'http://localhost:8001',
      estacionamentoApiBase:
      process.env.NUXT_PUBLIC_ESTACIONAMENTO_API_BASE || 'http://localhost:8080'
    },
  },
})
