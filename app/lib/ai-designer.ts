import { GoogleGenerativeAI } from '@google/generative-ai'

function isValidTailwindClass(cls: string): boolean {
  if (!cls) return false
  // Basic allowlist patterns; keep conservative
  const patterns = [
    /^(container|flex|grid|block|inline|hidden)$/,
    /^(items|justify|content)-(start|end|center|between|around|evenly)$/, 
    /^(gap|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml)-[0-9]+$/, 
    /^w-\d+\/\d+|^w-(full|screen|auto)|^w-\d+$/, 
    /^h-\d+\/\d+|^h-(full|screen|auto)|^h-\d+$/, 
    /^rounded(-(sm|md|lg|xl|\d+))?$/, 
    /^border(-(\w+)(-\d{2,3})?)?$/, 
    /^shadow(-(sm|md|lg|xl))?$/, 
    /^(text|bg|from|to|via)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|100|200|300|400|500|600|700|800|900)$/, 
    /^text-(white|black|current)$/, 
    /^bg-(white|black|transparent)$/, 
    /^(hover:|focus:|md:|lg:|xl:).+/, 
    /^transition(-all|-(colors|opacity|transform))?$/, 
    /^duration-\d+$/, 
    /^(sticky|relative|absolute|fixed|static)$/, 
    /^(top|right|bottom|left|z)-\d+$/, 
    /^overflow-(hidden|auto|scroll)$/, 
    /^opacity-\d{2}$/,
    /^line-clamp-\d+$/,
  ]
  return patterns.some((p) => p.test(cls))
}

export function cleanTailwindClasses(input: string): string {
  let cleaned = (input || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^['"]|['"]$/g, '')
    .replace(/className\s*=\s*['"][^'"]+['"]/g, (m) => m.replace(/className\s*=\s*['"]|['"]/g, ''))
    .trim()

  const unique = Array.from(
    new Set(
      cleaned
        .split(/\s+/)
        .map((c) => c.trim())
        .filter((c) => !!c && isValidTailwindClass(c))
    )
  )

  return unique.join(' ').trim() || 'bg-white text-gray-900'
}

function extractClassesFromCode(code: string): string {
  const match = code?.match(/className=["']([^"']+)["']/)
  return match?.[1] || ''
}

function fallbackGenerate(prompt: string, code: string): string {
  const p = (prompt || '').toLowerCase()
  const base = extractClassesFromCode(code)
  if (p.includes('dark') || p.includes('داكن')) {
    return cleanTailwindClasses(`${base} bg-gray-900 text-white border-gray-800`)
  }
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-600 text-white border-blue-600',
    green: 'bg-emerald-600 text-white border-emerald-600',
    cyan: 'bg-cyan-600 text-white border-cyan-600',
    violet: 'bg-violet-600 text-white border-violet-600',
    rose: 'bg-rose-600 text-white border-rose-600',
    'أزرق': 'bg-blue-600 text-white border-blue-600',
    'أخضر': 'bg-emerald-600 text-white border-emerald-600',
    'بنفسجي': 'bg-violet-600 text-white border-violet-600',
    'وردي': 'bg-rose-600 text-white border-rose-600',
  }
  for (const key of Object.keys(colorMap)) {
    if (p.includes(key)) {
      return cleanTailwindClasses(`${base} ${colorMap[key]} rounded-xl shadow-lg transition-all duration-300`)
    }
  }
  // modern default
  return cleanTailwindClasses(`${base} bg-indigo-600 text-white rounded-xl shadow-md transition-all duration-300`)
}

export async function generateTailwindClasses(prompt: string, originalCode: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return fallbackGenerate(prompt, originalCode)
  }
  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    const systemPrompt = `You generate ONLY Tailwind CSS className strings for styling existing React/Next.js components.\n- Never modify HTML/JSX structure.\n- Output ONLY a space-separated list of Tailwind classes, no quotes, no markdown.\n- Prioritize layout, spacing, color, borders, shadows, responsiveness.`
    const userPrompt = `PROMPT:\n${prompt}\n\nCURRENT CODE (for context, do NOT rewrite):\n${originalCode}\n\nReturn only Tailwind classes:`
    const result = await model.generateContent([{ role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] } as any])
    const text = (await result.response.text()) || ''
    return cleanTailwindClasses(text)
  } catch (error) {
    if (process.env.DEBUG_GEMINI) {
      // eslint-disable-next-line no-console
      console.error('Gemini error:', error)
    }
    return fallbackGenerate(prompt, originalCode)
  }
}


