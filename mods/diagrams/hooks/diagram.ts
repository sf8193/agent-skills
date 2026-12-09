// The chat a prompt's Discord or Slack message came from (same wrapper hydra's mod parses, mod/hooks/reply.ts).
export function lastChat(text: string): string | undefined {
  return [...text.matchAll(/<channel source="plugin:discord:discord" chat_id="([^"]+)" message_id="[^"]+" user="[^"]*" user_id="(?!system"|session")[^"]+"/g)].map(m => m[1]).at(-1)
}

export const isMermaidFile = (path: string): boolean => path.endsWith('.mmd')

// The .mmd files a shell command names, as absolute paths. A relative path resolves against the command's own `cd`
// target; one with no `cd` to resolve it is skipped, since the mod cannot know the shell's directory.
export function mermaidPaths(command: string, home: string): string[] {
  const dir = command.match(/\bcd\s+(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))/)
  const base = (dir?.[1] ?? dir?.[2] ?? dir?.[3])?.replace(/^~(?=\/|$)/, home)
  const paths = (command.match(/[^\s'"<>|;&=]+\.mmd/g) ?? []).map(p => p.replace(/^~(?=\/)/, home))
  return [...new Set(paths.flatMap(p => (p.startsWith('/') ? [p] : base?.startsWith('/') ? [`${base}/${p}`] : [])))]
}
