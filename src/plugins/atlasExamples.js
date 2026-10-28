import { HTML_TAG_RE } from 'markdown-it/lib/common/html_re.mjs'

// Use Markdown-it's HTML tokenizer so quoted attributes, comments, and nested
// elements follow the same syntax as the rest of the Markdown document.
function readTag(source, offset) {
  const match = HTML_TAG_RE.exec(source.slice(offset))
  if (!match) return null
  const html = match[0]
  const name = /^<\/?([a-z][a-z0-9-]*)/i.exec(html)?.[1].toLowerCase()
  return { html, name, closing: html.startsWith('</'), selfClosing: html.endsWith('/>') }
}

function isExample(tag) {
  return tag?.name === 'atlas-example' && !tag.closing
}

function findBlockEnd(source, offset, opening, limit) {
  let depth = 1
  let cursor = offset + opening.html.length
  while (cursor < limit) {
    const next = source.indexOf('<', cursor)
    if (next < 0 || next >= limit) return null
    const tag = readTag(source, next)
    if (!tag) {
      cursor = next + 1
      continue
    }
    if (tag.name === opening.name) {
      if (tag.closing) depth--
      else if (!tag.selfClosing) depth++
    }
    cursor = next + tag.html.length
    if (depth === 0) return cursor
  }
  return null
}

function renderExample(tokens, index) {
  const source = tokens[index].content
  let output = ''
  let cursor = 0
  while (cursor < source.length) {
    const next = source.indexOf('<', cursor)
    if (next < 0) return output + source.slice(cursor)
    output += source.slice(cursor, next)
    const tag = readTag(source, next)
    if (tag) {
      output += tag.html
      cursor = next + tag.html.length
    } else {
      // Literal angle-bracket text that is not HTML (e.g. <profile_name>).
      output += '&lt;'
      cursor = next + 1
    }
  }
  return output
}

export default function atlasExamples(markdown) {
  markdown.block.ruler.before(
    'html_block',
    'atlas_example',
    (state, startLine, endLine, silent) => {
      if (!state.md.options.html || state.sCount[startLine] - state.blkIndent >= 4) return false
      const start = state.bMarks[startLine] + state.tShift[startLine]
      const opening = readTag(state.src, start)
      if (!isExample(opening) || opening.selfClosing) return false
      const end = findBlockEnd(state.src, start, opening, state.bMarks[endLine])
      if (end === null) return false

      let nextLine = startLine
      while (nextLine < endLine && state.bMarks[nextLine] < end) nextLine++
      // This is a standalone block; leave mixed inline content to normal Markdown.
      if (state.src.slice(end, state.eMarks[nextLine - 1]).trim()) return false
      if (silent) return true
      const token = state.push('atlas_example', opening.name, 0)
      token.block = true
      token.content = state.src.slice(start, end)
      token.map = [startLine, nextLine]
      state.line = nextLine
      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote'] }
  )
  markdown.renderer.rules.atlas_example = renderExample
}
