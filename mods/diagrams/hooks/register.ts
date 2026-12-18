// Personal hydra mod (mods.local/diagrams, gitignored): a .mmd file written or edited in a session is
// rendered to a PNG and posted to the chat of that session's last Discord or Slack message.
// A file written by a shell command is found by the .mmd path in the command text.
import type { On } from 'claude-code'
import { isMermaidFile, lastChat, mermaidPaths } from './diagram.ts'

const BRIDGE = 'plugin:discord:discord'
// PNGs go here, which settings.json denies for Read, so a rendered diagram can't be opened into context.

let chat: string | undefined
// Last posted text per file: an edit that leaves the diagram unchanged posts nothing.
const posted = new Map<string, string>()

// Renders one .mmd file and posts it to the chat. A missing file or unchanged text posts nothing.
// Top-level: Claude Code refuses to load a mod that passes $ to a function declared inside register.
async function render($: Parameters<Parameters<On>[2]>[0], path: string) {
  if (!chat || !isMermaidFile(path)) return
  const text = await $.fs.read(path).catch(() => undefined)
  if (text === undefined || posted.get(path) === text) return
  const home = await $.env.get('HOME')
  const MMDC = `${home}/.npm-global/bin/mmdc`
  const name = path.split('/').at(-1)!.replace(/\.mmd$/, '')
  const png = `${home}/.claude/diagrams/${name}.png`
  const run = await $.process.run([MMDC, '-i', path, '-o', png, '-b', 'white', '-s', '2'])
  posted.set(path, text)
  await $.mcp.call(BRIDGE, 'reply', run.exitCode === 0
    ? { chat_id: chat, text: `Diagram: ${name}`, files: [png] }
    : { chat_id: chat, text: `Diagram ${name} failed to render:\n${run.stderr.slice(0, 500)}` })
}

export function register(on: On) {
  on('prompt.submit', async ($, e, next) => {
    chat = lastChat(e.text) ?? chat
    return next(e)
  })

  for (const tool of ['Write', 'Edit'] as const) {
    on('tool.call', { tool }, async ($, e, next) => {
      const r = await next(e)
      if (!r.deny && !r.isError) await render($, e.file_path).catch(err => $.ui.log(`diagram ${e.file_path}: ${err}`))
      return r
    })
  }

  // Only a .mmd file the command changed: one it merely reads (`git diff x.mmd`, `cat x.mmd`) posts nothing.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const paths = mermaidPaths(e.command, await $.env.get('HOME'))
    const before = await Promise.all(paths.map(p => $.fs.read(p).catch(() => undefined)))
    const r = await next(e)
    if (r.deny || r.isError) return r
    for (const [i, p] of paths.entries()) {
      if (await $.fs.read(p).catch(() => undefined) === before[i]) continue
      await render($, p).catch(err => $.ui.log(`diagram ${p}: ${err}`))
    }
    return r
  })
}
