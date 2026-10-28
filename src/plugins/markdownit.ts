import MarkdownIt from 'markdown-it'
import MarkdownItAnchor from 'markdown-it-anchor'
import { frontmatterPlugin } from '@mdit-vue/plugin-frontmatter'
import { tocPlugin } from '@mdit-vue/plugin-toc'
import type { App } from 'vue'
import atlasExamples from './atlasExamples.js'

// Initialize Markdown-it with settings and plugins
const markdownit = new MarkdownIt({
  html: true,
  linkify: true,
})
  .use(MarkdownItAnchor, {
    slugify: (s) =>
      s
        .toLowerCase()
        // keep only letters, numbers, _ and -
        .replace(/[^a-z0-9_\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-'),
  })
  .use(frontmatterPlugin)
  .use(tocPlugin, { level: [4, 5] })
  .use(atlasExamples)

// Adding new rendering rules to apply Vuetify styling
// https://github.com/markdown-it/markdown-it/blob/master/docs/examples/renderer_rules.md#adding-new-rules

// Create proxy for rules modification
const proxy = (tokens: any[], idx: number, options: object, env: object, self: any) =>
  self.renderToken(tokens, idx, options)

// Apply Vuetify text styling to list items
const defaultBulletListOpenRenderer = markdownit.renderer.rules.bullet_list_open || proxy
markdownit.renderer.rules.bullet_list_open = function (tokens, idx, options, env, self) {
  // Apply Vuetify styling
  tokens[idx].attrJoin('class', 'mb-4')
  return defaultBulletListOpenRenderer(tokens, idx, options, env, self)
}

const defaultOrderedListOpenRenderer = markdownit.renderer.rules.ordered_list_open || proxy
markdownit.renderer.rules.ordered_list_open = function (tokens, idx, options, env, self) {
  // Apply the Vuetify styling
  tokens[idx].attrJoin('class', 'mb-4')
  return defaultOrderedListOpenRenderer(tokens, idx, options, env, self)
}

// Apply Vuetify text classes to heading elements
// https://github.com/markdown-it/markdown-it/blob/master/docs/examples/renderer_rules.md#reusing-existing-rules
const defaultHeadingOpenRenderer = markdownit.renderer.rules.heading_open || proxy

markdownit.renderer.rules.heading_open = function (tokens, idx, options, env, self) {
  // Apply the appropriate Vuetify typography class, for ex. `text-h2`
  // https://vuetifyjs.com/en/styles/text-and-typography/#typography
  tokens[idx].attrJoin('class', `text-${tokens[idx].tag}`)
  // Add whitespace
  if (tokens[idx].tag === 'h4') {
    // Section titles in AI security 101 document
    tokens[idx].attrJoin('class', 'mt-10')
  }
  tokens[idx].attrJoin('class', 'mb-3')
  return defaultHeadingOpenRenderer(tokens, idx, options, env, self)
}

// Wrap any HTML tables with Vuetify table classes
// https://github.com/markdown-it/markdown-it/blob/master/docs/examples/renderer_rules.md#to-add-a-wrapper-element

const defaultTableOpenRenderer = markdownit.renderer.rules.table_open || proxy
markdownit.renderer.rules.table_open = (tokens, idx, options, env, self) => {
  return `<div class="v-table v-table--density-comfortable mb-4"><div class="v-table__wrapper">${defaultTableOpenRenderer(tokens, idx, options, env, self)}`
}

const defaultTableCloseRenderer = markdownit.renderer.rules.table_close || proxy
markdownit.renderer.rules.table_close = (tokens, idx, options, env, self) => {
  return `${defaultTableCloseRenderer(tokens, idx, options, env, self)}</div></div>`
}

export default {
  install: (app: App) => {
    // Usage in setup:
    //  import { inject } from 'vue'
    //  const md = inject('markdownit')
    app.provide('markdownit', markdownit)
  },
}
