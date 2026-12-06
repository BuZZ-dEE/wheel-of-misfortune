import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_SEGMENTS, STORAGE_KEY, useSegments } from './useSegments'

beforeEach(() => {
  window.localStorage.clear()
})

describe('useSegments', () => {
  it('starts empty', () => {
    const { segments } = useSegments()
    expect(segments.value).toEqual([])
  })

  it('adds trimmed segments with an id and color', () => {
    const { segments, add } = useSegments()
    const added = add('  Coffee run  ')
    expect(added).not.toBeNull()
    expect(segments.value).toHaveLength(1)
    expect(segments.value[0].label).toBe('Coffee run')
    expect(segments.value[0].color).toMatch(/^hsl\(/)
    expect(segments.value[0].id).toBeTruthy()
  })

  it('rejects blank labels and enforces the label length cap', () => {
    const { segments, add } = useSegments()
    expect(add('   ')).toBeNull()
    expect(segments.value).toHaveLength(0)
    add('x'.repeat(60))
    expect(segments.value[0].label).toHaveLength(40)
  })

  it('enforces the segment count cap', () => {
    const { segments, add } = useSegments()
    for (let i = 0; i < MAX_SEGMENTS; i++) add(`item ${i}`)
    expect(segments.value).toHaveLength(MAX_SEGMENTS)
    expect(add('one too many')).toBeNull()
  })

  it('persists to localStorage and reloads', () => {
    const first = useSegments()
    first.add('Wash dishes')
    const second = useSegments()
    expect(second.segments.value).toHaveLength(1)
    expect(second.segments.value[0].label).toBe('Wash dishes')
  })

  it('survives corrupt storage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not json')
    const { segments } = useSegments()
    expect(segments.value).toEqual([])

    window.localStorage.setItem(STORAGE_KEY, '{"nope": true}')
    expect(useSegments().segments.value).toEqual([])

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'a', label: 'ok' },
        { id: 1 },
        'junk',
        { id: 'b', label: 'good', color: 'red' },
      ]),
    )
    const reloaded = useSegments()
    expect(reloaded.segments.value.map((s) => s.label)).toEqual(['good'])
  })

  it('renames, removes and clears', () => {
    const { segments, add, rename, remove, clear } = useSegments()
    const a = add('Alpha')!
    add('Beta')
    rename(a.id, '  Alpha II  ')
    expect(segments.value[0].label).toBe('Alpha II')
    rename(a.id, '   ')
    expect(segments.value[0].label).toBe('Alpha II')
    remove(a.id)
    expect(segments.value.map((s) => s.label)).toEqual(['Beta'])
    clear()
    expect(segments.value).toEqual([])
  })

  it('gates spinning on at least two segments', () => {
    const { add, remove, canSpin, segments } = useSegments()
    expect(canSpin.value).toBe(false)
    add('one')
    expect(canSpin.value).toBe(false)
    add('two')
    expect(canSpin.value).toBe(true)
    remove(segments.value[0].id)
    expect(canSpin.value).toBe(false)
  })
})
