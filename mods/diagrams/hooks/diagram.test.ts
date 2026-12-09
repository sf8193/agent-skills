import { expect, test } from 'claude-code/testing'
import { isMermaidFile, lastChat, mermaidPaths } from './diagram.ts'

test('a shell command names the .mmd files it writes', () => {
  expect(mermaidPaths('cat > /w/d/map.mmd <<E', '/h')).toEqual(['/w/d/map.mmd'])
  expect(mermaidPaths('cd ~/w/d && cat > map.mmd <<E', '/h')).toEqual(['/h/w/d/map.mmd'])
  expect(mermaidPaths('cat > map.mmd', '/h')).toEqual([])
})

test('only .mmd files render', () => {
  expect(isMermaidFile('/w/design/map.mmd')).toBe(true)
  expect(isMermaidFile('/w/design/map.md')).toBe(false)
})

test('last chat comes from the newest wrapped Discord message', () => {
  const m = (c: string) => `<channel source="plugin:discord:discord" chat_id="${c}" message_id="1" user="sf" user_id="2" ts="x">hi</channel>`
  expect(lastChat(m('111') + m('222'))).toBe('222')
  expect(lastChat('plain prompt')).toBeUndefined()
  const slack = `<channel source="plugin:discord:discord" chat_id="D0B6KKFNH4N:1793.5" message_id="1793.6" user="Sam" user_id="U084P1E92NP" ts="x">hi</channel>`
  expect(lastChat(slack)).toBe('D0B6KKFNH4N:1793.5')
  const note = `<channel source="plugin:discord:discord" chat_id="9" message_id="" user="system" user_id="system" ts="x">n</channel>`
  expect(lastChat(note)).toBeUndefined()
})
