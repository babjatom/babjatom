import {
  type AgentLogo,
  claudeLogo,
  deepseekLogo,
  openaiLogo,
  opencodeLogo,
} from './agent-logos'

export type AgentId = 'cto' | 'designer' | 'swe' | 'qa' | 'juniors'

export type Agent = {
  id: AgentId
  role: string
  /** Takes a whole row on wide screens. */
  fullRow?: boolean
  /** The model first, then the tool it runs in, if the card names one. */
  logos: AgentLogo[]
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
    fullRow: true,
    logos: [claudeLogo],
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
    logos: [openaiLogo],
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
    logos: [claudeLogo],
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
    logos: [openaiLogo],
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
  {
    id: 'juniors',
    role: 'Junior developers',
    fullRow: true,
    logos: [deepseekLogo, opencodeLogo],
    model: 'DeepSeek V4.1 Flash',
    maker: 'DeepSeek, running in OpenCode',
    tasks: ['Small tickets', 'Tests', 'Docs'],
    reason:
      'Juniors get many small tasks, so price matters most. It scores a bit lower than Kimi K3.1 Pro on Terminal-Bench 4.1 (61.1% against 68.2%, reported by DeepSeek), but its output costs about 8 times less. OpenCode can ask before it runs a command, which is good for juniors.',
    source: {
      label: 'Apiyi',
      href: 'https://help.apiyi.com/en/deepseek-v4-1-flash-1214-vs-kimi-k3-1-pro-en.html',
    },
  },
]
