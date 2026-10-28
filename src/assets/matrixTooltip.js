import MarkdownIt from 'markdown-it'

const markdown = new MarkdownIt({ html: true })

function inlineText(tokens = []) {
  return tokens
    .map((token) => {
      if (token.type === 'text' || token.type === 'code_inline') return token.content
      if (token.type === 'softbreak' || token.type === 'hardbreak') return ' '
      if (token.type === 'html_inline' && /^<br\b/i.test(token.content)) return ' '
      return token.children ? inlineText(token.children) : ''
    })
    .join('')
}

/** A non-interactive plain-text preview; keep full descriptions on detail pages. */
export function getMatrixDescriptionPreview(description, maxLength = 250) {
  if (typeof description !== 'string') return ''
  const source = description.replace(/\[\[[^\]]+\]\]/g, '')
  const tokens = markdown.parse(source, {})
  let text = ''
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]
    if (token.type === 'inline' && tokens[index - 1]?.type === 'paragraph_open') {
      text = inlineText(token.children)
    } else if (token.type === 'html_block') {
      text = markdown.utils.unescapeAll(
        token.content
          .replace(/<!--[^]*?-->/g, '')
          .replace(/<(script|style)\b[^>]*>[^]*?<\/\1\s*>/gi, '')
          .split(/<\/p\s*>/i)[0]
          .replace(/<[^>]*>/g, ' ')
      )
    }
    if (text.trim()) break
  }
  text = text.replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text
  const prefix = text.slice(0, maxLength - 1)
  return `${(prefix.replace(/\s+\S*$/, '') || prefix).trimEnd()}…`
}
