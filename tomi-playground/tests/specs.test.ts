import { expect, it } from 'vitest'

/**
 * Every scenario in `specs/` needs a test with `// Scenario: <name>` directly
 * above it. This checks that the link exists, not what the test asserts.
 */
const specs = import.meta.glob<string>('../specs/*.feature', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const tests = import.meta.glob<string>(['./*.test.{ts,tsx}', '!./specs.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

const problems: string[] = []

const scenarios = new Map<string, { file: string; tags: string[] }>()
for (const [path, text] of Object.entries(specs)) {
  const file = path.replace('../', '')
  let tags: string[] = []
  for (const line of text.split('\n').map((l) => l.trim())) {
    const name = /^Scenario(?: Outline)?:\s*(.+)$/.exec(line)?.[1]
    if (name) {
      const other = scenarios.get(name)
      if (other) problems.push(`"${name}" is in ${other.file} and ${file}. Rename one.`)
      scenarios.set(name, { file, tags })
    }
    if (line.startsWith('@')) tags = [...tags, ...line.split(/\s+/)]
    else if (line && !line.startsWith('#')) tags = []
  }
}

const linked = new Set<string>()
for (const [path, text] of Object.entries(tests)) {
  const file = path.replace('./', 'tests/')
  let above: string[] = []
  for (const line of text.split('\n').map((l) => l.trim())) {
    const name = /^\/\/ Scenario:\s*(.+)$/.exec(line)?.[1]
    if (name) {
      above.push(name)
      if (!scenarios.has(name)) problems.push(`${file} names "${name}", which is not in specs/.`)
    } else if (above.length > 0) {
      // A skipped test does not count.
      if (/^it(\.each)?\(/.test(line)) above.forEach((n) => linked.add(n))
      else problems.push(`${file}: "${above[0]}" is not directly above an it() that runs.`)
      above = []
    }
  }
}

for (const [name, { file, tags }] of scenarios) {
  if (linked.has(name)) {
    if (tags.includes('@untested')) problems.push(`"${name}" has a test. Remove @untested in ${file}.`)
  } else if (!tags.includes('@wip') && !tags.includes('@untested')) {
    problems.push(`"${name}" in ${file} has no test. Add "// Scenario: ${name}" above one.`)
  }
}

it('has a test for every scenario', () => {
  expect(scenarios.size).toBeGreaterThan(0)
  expect(problems).toEqual([])
})
