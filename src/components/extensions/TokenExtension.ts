import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import TokenComponent from './TokenComponent.vue'

export interface TokenOptions {
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    token: {
      setToken: (tokenName: string) => ReturnType
    }
  }
}

export const TokenExtension = Node.create<TokenOptions>({
  name: 'token',

  group: 'inline',

  inline: true,

  atom: true,

  addAttributes() {
    return {
      tokenName: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-token-name'),
        renderHTML: (attributes) => {
          return {
            'data-token-name': attributes.tokenName,
          }
        },
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-token-name]',
        getAttrs: (element) => {
          if (typeof element === 'string') return false
          const tokenName = element.getAttribute('data-token-name')
          return tokenName ? { tokenName } : false
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes, { class: 'token-node' })]
  },

  addNodeView() {
    return VueNodeViewRenderer(TokenComponent)
  },

  addCommands() {
    return {
      setToken:
        (tokenName: string) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: { tokenName },
          })
        },
    }
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('tokenAutoComplete'),
        props: {
          handleTextInput: (view, from, to, text) => {
            // Check if we just completed a token pattern
            const { state } = view
            const $pos = state.doc.resolve(from)
            const textBefore = $pos.parent.textBetween(
              Math.max(0, $pos.parentOffset - 50),
              $pos.parentOffset,
              null,
              '\ufffc'
            )
            const textAfter = text
            const fullText = textBefore + textAfter

            // Match {{ tokenName }} pattern
            const tokenMatch = fullText.match(/\{\{\s*(\w+)\s*\}\}$/)

            if (tokenMatch && text === '}') {
              const tokenName = tokenMatch[1]
              const matchStart = from - (tokenMatch[0].length - 1)

              // Replace the matched text with a token node
              const tr = state.tr.replaceWith(
                matchStart,
                to,
                this.type.create({ tokenName })
              )

              view.dispatch(tr)
              return true
            }

            return false
          },
        },
      }),
    ]
  },
})
