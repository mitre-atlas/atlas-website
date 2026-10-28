import MarkdownIt from 'markdown-it'

const snippetMarkdown = new MarkdownIt({ html: true })

export function searchSnippetText(source) {
  const cleaned = source
    .replace(/\[\[[^\]]+\]\]/g, '')
    .replace(/\(Citation:\s*[^)]+\)/gi, '')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  function plainText(tokens) {
    return tokens
      .map((token) => {
        if (token.children) return plainText(token.children)
        if (token.type === 'html_inline' || token.type === 'html_block') {
          return token.content.replace(/<[^>]*>/g, ' ')
        }
        if (['text', 'code_inline', 'code_block', 'fence'].includes(token.type))
          return token.content
        if (token.block || ['softbreak', 'hardbreak'].includes(token.type)) return ' '
        return ''
      })
      .join('')
  }
  return plainText(snippetMarkdown.parse(cleaned, {}))
    .replace(/https?:\/\/[^\s<>]+/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseSearchQuery(query) {
  return [...(query || '').matchAll(/"([^"]*)"|([^\s"]+)/g)]
    .map((match) => ({
      value: (match[1] ?? match[2]).trim().replace(/\s+/g, ' ').toLocaleLowerCase(),
      phrase: match[1] !== undefined,
    }))
    .filter(({ value }) => value)
}

export function highlightSearchTerms(text, query) {
  const terms = [...new Set(parseSearchQuery(query).flatMap(({ value }) => value.split(' ')))].sort(
    (a, b) => b.length - a.length
  )
  if (!terms.length) return [{ text, matched: false }]
  const pattern = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  return text
    .split(new RegExp(`(${pattern})`, 'gi'))
    .map((part, index) => ({ text: part, matched: index % 2 === 1 }))
    .filter((part) => part.text)
}

// Skip presentation fields and generated copies of other objects.
const ignoredKeys = new Set(['route', 'label', 'columnNames', 'techniques', 'subtechniques'])
const typePriority = new Map(
  ['technique', 'tactic', 'mitigation', 'case-study', 'entity', 'software'].map((type, index) => [
    type,
    index,
  ])
)

function textValues(value) {
  if (value == null) return []
  if (Array.isArray(value)) return value.flatMap(textValues)
  if (typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      ignoredKeys.has(key) ? [] : textValues(child)
    )
  }
  return [String(value)]
}

export function createSearchIndex(objects, relationships = {}) {
  return objects.map((object) => {
    const values = [...textValues(object), ...textValues(relationships[object.id])]
    const text = values.join(' ')
    const displayText = searchSnippetText(text)
    return {
      id: object.id,
      title: object.label || object.name || object.id,
      type: object['object-type'] || 'matrix',
      typeLabel: (object['object-type'] || 'matrix')
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
      description: searchSnippetText(textValues(object.description).join(' ')),
      route: object.route,
      text,
      displayText,
      normalizedText: `${text} ${displayText}`.toLocaleLowerCase(),
      phraseValues: values
        .flatMap((value) => [value, searchSnippetText(value)])
        .map((value) => value.replace(/\s+/g, ' ').toLocaleLowerCase()),
    }
  })
}

export function searchAtlas(index, query) {
  const clauses = parseSearchQuery(query)
  if (!clauses.length) return []
  const terms = clauses.map(({ value }) => value)
  const normalizedQuery = terms.join(' ')
  return index
    .filter((entry) =>
      clauses.every(({ value, phrase }) =>
        phrase
          ? entry.phraseValues.some((text) => text.includes(value))
          : entry.normalizedText.includes(value)
      )
    )
    .map((entry) => {
      const id = entry.id.toLocaleLowerCase()
      const title = entry.title.toLocaleLowerCase()
      const score =
        id === normalizedQuery
          ? 5
          : id.startsWith(normalizedQuery)
            ? 4
            : terms.every((term) => id.includes(term))
              ? 3
              : terms.every((term) => title.includes(term))
                ? 2
                : 1
      const description = entry.description || ''
      const snippetText = terms.some((term) => description.toLocaleLowerCase().includes(term))
        ? description
        : entry.displayText
      const normalizedSnippet = snippetText.toLocaleLowerCase()
      const phrasePosition = normalizedSnippet.indexOf(normalizedQuery)
      const matchPosition =
        phrasePosition >= 0
          ? phrasePosition
          : Math.min(
              ...terms.map((term) => normalizedSnippet.indexOf(term)).filter((pos) => pos >= 0)
            )
      const start = Number.isFinite(matchPosition) ? Math.max(0, matchPosition - 45) : 0
      const end = Math.min(snippetText.length, start + 180)
      return {
        ...entry,
        score,
        snippet: `${start ? '…' : ''}${snippetText.slice(start, end)}${end < snippetText.length ? '…' : ''}`,
      }
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (typePriority.get(a.type) ?? typePriority.size) -
          (typePriority.get(b.type) ?? typePriority.size) ||
        a.title.localeCompare(b.title)
    )
}
