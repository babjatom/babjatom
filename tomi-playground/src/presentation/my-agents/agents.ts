export type AgentId = 'cto' | 'designer' | 'swe' | 'qa'

export type Agent = {
  id: AgentId
  role: string
  model: string
  maker: string
  tasks: string[]
  reason: string
  source: { label: string; href: string }
}

/** Update together with the picks below. */
export const MODELS_CHECKED = 'December 2026'

export const agents: Agent[] = [
  {
    id: 'cto',
    role: 'CTO',
    model: 'Claude Fable 5.2',
    maker: 'Anthropic',
    tasks: ['Architecture', 'Technical plans', 'Hard decisions'],
    reason:
      'It beats the other top models on HLE-Diamond, a test of very hard expert questions (80.2%). It is expensive, but a CTO makes a few big decisions, not hundreds of small ones.',
    source: {
      label: 'LLM Leaderboard',
      href: 'https://llmleaderboard.com/guides/claude-5-6-vs-gpt-6-3-astra',
    },
  },
  {
    id: 'designer',
    role: 'Graphic designer',
    model: 'GPT Image 2.6 Sunburst',
    maker: 'OpenAI',
    tasks: ['Illustrations', 'Logos and icons', 'Image edits'],
    reason:
      'It ranks first on Artificial Analysis, where people vote on images without knowing who made them. It can also export SVG, which logos and icons need.',
    source: {
      label: 'Entagl',
      href: 'https://www.entagl.com/blog/ai-image-models-december-2026-leaders-trust-gap',
    },
  },
  {
    id: 'swe',
    role: 'Software engineer',
    model: 'Claude Opus 5.6',
    maker: 'Anthropic',
    tasks: ['Features', 'Bug fixes', 'Refactoring'],
    reason:
      'It leads Terminal-Bench 4.1, a test of real work in a terminal (73.2%), and costs half as much per token as Claude Fable 5.2.',
    source: {
      label: 'LLM Leaderboard',
      href: 'https://llmleaderboard.com/guides/claude-5-6-vs-gpt-6-3-astra',
    },
  },
  {
    id: 'qa',
    role: 'QA engineer',
    model: 'GPT-6.3 Astra',
    maker: 'OpenAI',
    tasks: ['Code review', 'Test plans', 'Clicking through the app'],
    reason:
      'The engineer’s work gets checked by a model from another company, so they are less likely to miss the same bugs. The earlier GPT-6 Astra had the top score in a test of finding real bugs.',
    source: {
      label: 'Macroscope',
      href: 'https://macroscope.com/content/ai-code-review-benchmark-best-models',
    },
  },
]
