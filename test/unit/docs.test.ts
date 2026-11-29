import { describe, expect, it } from 'vitest'
import {
  docsProjectKey,
  docsProjectNodes,
  filterProjectSurround,
  isInDocsProject,
  projectNavigation,
  withExactLinks
} from '../../app/utils/docs'

// Shape returned by queryCollectionNavigation('docs') (checked against the dev server).
const navigation = [{
  title: 'Docs',
  path: '/docs',
  stem: 'docs',
  page: false as const,
  children: [
    {
      title: 'Selenium',
      path: '/docs/selenium',
      stem: 'docs/selenium/index',
      children: [
        { title: 'Introduction', path: '/docs/selenium', stem: 'docs/selenium/index' },
        {
          title: 'Administration',
          path: '/docs/selenium/admin',
          stem: 'docs/selenium/1.admin',
          page: false as const,
          children: [{ title: 'Installation', path: '/docs/selenium/admin/installation' }]
        }
      ]
    },
    {
      title: 'Selenium Extra',
      path: '/docs/selenium-extra',
      children: [{ title: 'Home', path: '/docs/selenium-extra' }]
    }
  ]
}]

describe('docs navigation', () => {
  it('returns the project folders below the /docs root', () => {
    expect(docsProjectNodes(navigation).map(node => node.path)).toEqual(['/docs/selenium', '/docs/selenium-extra'])
    expect(docsProjectNodes(null)).toEqual([])
  })

  it('returns only the children of the requested project', () => {
    expect(projectNavigation(navigation, 'selenium').map(node => node.title)).toEqual(['Introduction', 'Administration'])
    expect(projectNavigation(navigation, 'selenium-extra').map(node => node.title)).toEqual(['Home'])
    expect(projectNavigation(navigation, 'nope')).toEqual([])
    expect(projectNavigation(undefined, 'selenium')).toEqual([])
  })
})

describe('docs paths', () => {
  it('extracts the project key', () => {
    expect(docsProjectKey('/docs/selenium/dev/api')).toBe('selenium')
    expect(docsProjectKey('/docs/selenium')).toBe('selenium')
    expect(docsProjectKey('/docs')).toBeNull()
    expect(docsProjectKey('/software/selenium')).toBeNull()
  })

  it('matches the project root and pages below it, not projects sharing a prefix', () => {
    expect(isInDocsProject('/docs/selenium', 'selenium')).toBe(true)
    expect(isInDocsProject('/docs/selenium/dev/api', 'selenium')).toBe(true)
    expect(isInDocsProject('/docs/selenium-extra', 'selenium')).toBe(false)
    expect(isInDocsProject('/docs/other/selenium', 'selenium')).toBe(false)
    expect(isInDocsProject(undefined, 'selenium')).toBe(false)
  })
})

describe('filterProjectSurround', () => {
  const last = { path: '/docs/selenium/dev/api/pearls', title: 'Pearls' }
  const other = { path: '/docs/selenium-extra', title: 'Home' }

  it('drops neighbours from other projects and keeps positions', () => {
    expect(filterProjectSurround([last, other], 'selenium')).toEqual([last, null])
    expect(filterProjectSurround([last, other], 'selenium-extra')).toEqual([null, other])
  })

  it('keeps null ends and tolerates missing input', () => {
    expect(filterProjectSurround([null, last], 'selenium')).toEqual([null, last])
    expect(filterProjectSurround(null, 'selenium')).toEqual([])
  })
})

describe('withExactLinks', () => {
  it('marks every link of the tree as exact without changing the input', () => {
    const tree = [{ title: 'A', path: '/docs/a', children: [{ title: 'B', path: '/docs/a/b' }] }]
    const result = withExactLinks(tree)
    expect(result[0]).toMatchObject({ path: '/docs/a', exact: true })
    expect(result[0]!.children![0]).toMatchObject({ path: '/docs/a/b', exact: true })
    expect(tree[0]).not.toHaveProperty('exact')
  })
})
