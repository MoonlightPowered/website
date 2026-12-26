import { describe, expect, it } from 'vitest'
import { configFileKey, configFileList, configNodeIds, configTree } from '../../app/utils/config-tree'

const raw = {
  _version: { default: '1' },
  knockback: {
    horizontal: { default: '0.4', description: ' Horizontal velocity\nadded on every hit ' }
  },
  pearls: {
    'assisted-blocks': {
      default: [{ 'block': { default: 'minecraft:chest', description: 'Block or block tag' }, 'chain-teleport': { default: 'false' } }],
      description: 'Blocks that can assist pearl teleports'
    },
    'worlds': ['world', 'world_nether'],
    'plain': [{ name: { default: 'a' } }]
  }
}

describe('configTree', () => {
  const tree = configTree(raw, ['legacy'])

  it('keeps the file order and tells settings from sections', () => {
    expect(tree.map(node => [node.kind, node.key])).toEqual([['setting', '_version'], ['section', 'knockback'], ['section', 'pearls']])
    expect(tree[0]).toEqual({ kind: 'setting', key: '_version', id: 'legacy._version', value: '1', description: undefined })
  })

  it('builds ids from the path and trims descriptions', () => {
    const knockback = tree[1]
    expect(knockback?.kind === 'section' && knockback.children[0]).toEqual({
      kind: 'setting', key: 'horizontal', id: 'legacy.knockback.horizontal', value: '0.4', description: 'Horizontal velocity\nadded on every hit'
    })
  })

  it('reads a list from a described default, a list of maps and a list of values', () => {
    const pearls = tree[2]
    if (pearls?.kind !== 'section') throw new Error('pearls is not a section')
    const [assisted, worlds, plain] = pearls.children
    expect(assisted).toMatchObject({ kind: 'list', description: 'Blocks that can assist pearl teleports', values: [] })
    expect(assisted?.kind === 'list' && assisted.item?.map(node => node.id)).toEqual([
      'legacy.pearls.assisted-blocks.block', 'legacy.pearls.assisted-blocks.chain-teleport'
    ])
    expect(worlds).toMatchObject({ kind: 'list', item: null, values: ['world', 'world_nether'] })
    expect(plain).toMatchObject({ kind: 'list', description: undefined })
  })

  it('accepts unquoted defaults', () => {
    expect(configTree({ enabled: { default: true }, speed: 1.5 })).toMatchObject([{ value: 'true' }, { value: '1.5' }])
  })

  it('lists every id', () => {
    expect(configNodeIds(tree)).toEqual([
      'legacy._version', 'legacy.knockback', 'legacy.knockback.horizontal', 'legacy.pearls',
      'legacy.pearls.assisted-blocks', 'legacy.pearls.assisted-blocks.block', 'legacy.pearls.assisted-blocks.chain-teleport',
      'legacy.pearls.worlds', 'legacy.pearls.plain', 'legacy.pearls.plain.name'
    ])
  })
})

describe('config files', () => {
  it('names a file by its last segment', () => {
    expect(configFileKey('selenium/combat/legacy')).toBe('legacy')
    expect(configFileKey('selenium/selenium-global.yml')).toBe('selenium-global')
  })

  it('splits a file list', () => {
    expect(configFileList('a, b,,c ')).toEqual(['a', 'b', 'c'])
    expect(configFileList(undefined)).toEqual([])
  })
})
