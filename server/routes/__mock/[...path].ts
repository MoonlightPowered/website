/*
 * DEV ONLY: a stand-in for Sandrone's GraphQL API, for working on the downloads pages while no Sandrone is reachable.
 * Point `NUXT_SANDRONE_API_BASE` at `http://localhost:<port>/__mock`.
 *
 * Kept out of production twice: `nuxt.config.ts` ignores `server/routes/__mock/**` in production builds, and the
 * handler answers 404 outside `import.meta.dev` (so the fixtures are dead code even if it were bundled).
 *
 *   POST /__mock/graphql       answers RELEASE_PROJECT_QUERY and RELEASE_BUILDS_QUERY (server/utils/releases.ts)
 *   GET  /__mock/stats         request counts per operation, `{ counts: { ReleaseProject, ReleaseBuilds }, failing }`
 *   GET  /__mock/cache-keys    `useStorage('cache').getKeys()`
 *   POST /__mock/fail?on=1|0   make /graphql answer 500 (to test stale-on-error)
 *
 * Fixture projects (Sandrone keys): `selenium` (full data), `mock-empty` (a version, no builds),
 * `mock-no-versions` (no versions); any other key is not in the catalogue (`project: null`).
 */

interface MockState {
  counts: Record<string, number>
  failing: boolean
}

const state: MockState = { counts: { ReleaseProject: 0, ReleaseBuilds: 0 }, failing: false }

const SELENIUM_JAVA = {
  version: { minimum: 25 },
  flags: { recommended: ['-Xms4G', '-Xmx4G', '-XX:+UseG1GC', '-XX:+ParallelRefProcEnabled', '-XX:MaxGCPauseMillis=200', '-XX:+UnlockExperimentalVMOptions', '-XX:+DisableExplicitGC', '-XX:+AlwaysPreTouch'] }
}

function build(number: number, channel: string, createdAt: string, commits: { sha: string, message: string }[]) {
  const name = `selenium-26.3-${number}.jar`
  return {
    id: `QnVpbGQ6${number}`,
    number,
    createdAt,
    channel,
    artifactVersion: `26.3.build.${number}-alpha`,
    commits: commits.map(commit => ({ ...commit, url: `https://github.com/MoonlightPowered/Selenium/commit/${commit.sha}` })),
    downloads: [{
      name,
      size: 52_428_800 + number * 1024,
      url: `https://storage.sandrone.moonlightpowered.com/selenium/26.3/${number}/${name}`,
      checksums: { sha256: `9f2c4e1b7a6d3058c1e2f4a9b8d7c6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b${String(number).padStart(3, '0')}` }
    }]
  }
}

const SELENIUM_BUILDS = {
  newest: build(42, 'ALPHA', '2026-11-28T18:42:10.512Z', [
    { sha: 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678', message: 'Fix knockback friction when sprint-hitting\n\nThe horizontal component was applied twice.' },
    { sha: 'b2c3d4e5f60718293a4b5c6d7e8f901234567890', message: 'Add pearl chain teleport option to PearlProfile' },
    { sha: 'c3d4e5f60718293a4b5c6d7e8f90123456789012', message: 'Update upstream Paper' }
  ]),
  recommended: build(40, 'RECOMMENDED', '2026-11-20T09:15:00.000Z', [
    { sha: 'd4e5f60718293a4b5c6d7e8f9012345678901234', message: 'Stabilise combat profile registry' }
  ])
}

const PROJECTS: Record<string, { name: string, type: string, versions: { key: string, support: { status: string, end: string | null }, builds: number }[] }> = {
  'selenium': {
    name: 'Selenium',
    type: 'SERVER',
    versions: [
      { key: '26.3', support: { status: 'SUPPORTED', end: null }, builds: 42 },
      { key: '1.21.11', support: { status: 'DEPRECATED', end: '2026-06-01' }, builds: 12 },
      { key: '26.4-pre1', support: { status: 'SUPPORTED', end: null }, builds: 0 }
    ]
  },
  'mock-empty': {
    name: 'Mock Empty',
    type: 'PAPER_PLUGIN',
    versions: [{ key: '26.3', support: { status: 'SUPPORTED', end: null }, builds: 0 }]
  },
  'mock-no-versions': { name: 'Mock No Versions', type: 'PAPER_PLUGIN', versions: [] }
}

function releaseProject(key: string) {
  const project = PROJECTS[key]
  if (!project) return { project: null }
  return {
    project: {
      key,
      name: project.name,
      type: project.type,
      gitRepository: key === 'selenium' ? { forge: 'GITHUB', name: 'MoonlightPowered/Selenium', url: 'https://github.com/MoonlightPowered/Selenium' } : null,
      versions: {
        totalCount: project.versions.length,
        nodes: project.versions.map(version => ({ key: version.key, support: version.support, builds: { totalCount: version.builds } }))
      }
    }
  }
}

function releaseBuilds(key: string, versionKey: string) {
  const project = PROJECTS[key]
  const version = project?.versions.find(v => v.key === versionKey)
  if (!project) return { project: null }
  if (!version) return { project: { version: null } }
  const full = key === 'selenium' && version.builds > 0
  return {
    project: {
      version: {
        key: version.key,
        support: version.support,
        java: null,
        family: { java: SELENIUM_JAVA },
        newest: { nodes: full ? [SELENIUM_BUILDS.newest] : [] },
        recommended: { nodes: full ? [SELENIUM_BUILDS.recommended] : [] }
      }
    }
  }
}

export default defineEventHandler(async (event) => {
  if (!import.meta.dev) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  const path = getRouterParam(event, 'path') ?? ''
  const method = event.method

  if (path === 'stats' && method === 'GET') return state

  // what Nitro's cache storage holds (how invalidateProjectRelease's key format was checked)
  if (path === 'cache-keys' && method === 'GET') return useStorage('cache').getKeys()

  if (path === 'fail' && method === 'POST') {
    state.failing = getQuery(event).on === '1'
    return state
  }

  if (path === 'graphql' && method === 'POST') {
    const body = await readBody<{ query?: string, variables?: Record<string, unknown> }>(event)
    const operation = /query\s+(\w+)/.exec(body?.query ?? '')?.[1] ?? 'unknown'
    state.counts[operation] = (state.counts[operation] ?? 0) + 1
    if (state.failing) {
      throw createError({ statusCode: 500, statusMessage: 'Mock Sandrone failure' })
    }
    const variables = body?.variables ?? {}
    if (operation === 'ReleaseProject') return { data: releaseProject(String(variables.key)) }
    if (operation === 'ReleaseBuilds') return { data: releaseBuilds(String(variables.project), String(variables.version)) }
    return { errors: [{ message: `Mock does not know operation ${operation}` }], data: null }
  }

  throw createError({ statusCode: 404, statusMessage: 'Not Found' })
})
