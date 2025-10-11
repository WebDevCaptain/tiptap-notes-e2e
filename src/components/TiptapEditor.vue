<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extension-placeholder'
import { Highlight } from '@tiptap/extension-highlight'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { TokenExtension } from './extensions/TokenExtension'
import { watch, onBeforeUnmount, provide, onMounted, ref, computed } from 'vue'
import { useNotesStore } from '@/stores/notes'

const props = defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const notesStore = useNotesStore()
const editorElement = ref<HTMLElement | null>(null)

// Provide tokens to the TokenComponent as a computed ref for reactivity
const tokensRef = computed(() => notesStore.tokens)
provide('tokens', tokensRef)

const editor = useEditor({
  content: props.modelValue,
  extensions: [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3],
      },
    }),
    Placeholder.configure({
      placeholder: props.placeholder || 'Start writing...',
    }),
    Highlight.configure({
      multicolor: true,
    }),
    TextStyle,
    Color,
    TokenExtension,
  ],
  editorProps: {
    attributes: {
      class: 'editor-prose',
    },
    handleDOMEvents: {
      copy: (view, event) => {
        const { from, to } = view.state.selection
        let textWithTokens = ''

        // Traverse the selected nodes to build text with token patterns
        view.state.doc.nodesBetween(from, to, (node, pos) => {
          if (node.type.name === 'token') {
            // Add the token pattern
            textWithTokens += `{{ ${node.attrs.tokenName} }}`
          } else if (node.isText) {
            // Calculate the actual text range within the selection
            const start = Math.max(from, pos)
            const end = Math.min(to, pos + node.nodeSize)
            const offset = start - pos
            const length = end - start
            textWithTokens += node.text?.substring(offset, offset + length) || ''
          } else if (node.isBlock && textWithTokens && !textWithTokens.endsWith('\n')) {
            // Add newline between blocks
            textWithTokens += '\n'
          }
        })

        // Replace tokens with their actual values
        let substitutedText = textWithTokens
        notesStore.tokens.forEach((token) => {
          const tokenPattern = new RegExp(`\\{\\{\\s*${token.id}\\s*\\}\\}`, 'g')
          substitutedText = substitutedText.replace(tokenPattern, token.value)
        })

        // Set clipboard data with substituted text
        event.clipboardData?.setData('text/plain', substitutedText)
        event.preventDefault()
        return true
      },
    },
  },
  onUpdate: ({ editor }) => {
    emit('update:modelValue', editor.getHTML())
  },
})

watch(
  () => props.modelValue,
  (value) => {
    const isSame = editor.value?.getHTML() === value
    if (!isSame && editor.value) {
      editor.value.commands.setContent(value, false)
    }
  },
)

onBeforeUnmount(() => {
  editor.value?.destroy()
})

function insertToken(tokenId: string) {
  if (editor.value) {
    editor.value.chain().focus().setToken(tokenId).run()
    // Add a space after the token for better UX
    editor.value.chain().focus().insertContent(' ').run()
  }
}

defineExpose({
  insertToken,
})
</script>

<template>
  <div class="tiptap-editor">
    <div v-if="editor" class="toolbar">
      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleBold().run()"
          :class="{ 'is-active': editor.isActive('bold') }"
          title="Bold"
          type="button"
        >
          <strong>B</strong>
        </button>
        <button
          @click="editor.chain().focus().toggleItalic().run()"
          :class="{ 'is-active': editor.isActive('italic') }"
          title="Italic"
          type="button"
        >
          <em>I</em>
        </button>
        <button
          @click="editor.chain().focus().toggleStrike().run()"
          :class="{ 'is-active': editor.isActive('strike') }"
          title="Strike"
          type="button"
        >
          <s>S</s>
        </button>
        <button
          @click="editor.chain().focus().toggleCode().run()"
          :class="{ 'is-active': editor.isActive('code') }"
          title="Code"
          type="button"
        >
          &lt;/&gt;
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }"
          title="Heading 1"
          type="button"
        >
          H1
        </button>
        <button
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
          title="Heading 2"
          type="button"
        >
          H2
        </button>
        <button
          @click="editor.chain().focus().toggleHeading({ level: 3 }).run()"
          :class="{ 'is-active': editor.isActive('heading', { level: 3 }) }"
          title="Heading 3"
          type="button"
        >
          H3
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleBulletList().run()"
          :class="{ 'is-active': editor.isActive('bulletList') }"
          title="Bullet List"
          type="button"
        >
          • List
        </button>
        <button
          @click="editor.chain().focus().toggleOrderedList().run()"
          :class="{ 'is-active': editor.isActive('orderedList') }"
          title="Ordered List"
          type="button"
        >
          1. List
        </button>
        <button
          @click="editor.chain().focus().toggleCodeBlock().run()"
          :class="{ 'is-active': editor.isActive('codeBlock') }"
          title="Code Block"
          type="button"
        >
          { }
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleBlockquote().run()"
          :class="{ 'is-active': editor.isActive('blockquote') }"
          title="Quote"
          type="button"
        >
          "
        </button>
        <button
          @click="editor.chain().focus().setHorizontalRule().run()"
          title="Horizontal Rule"
          type="button"
        >
          —
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().toggleHighlight({ color: '#ffd700' }).run()"
          :class="{ 'is-active': editor.isActive('highlight') }"
          title="Highlight"
          type="button"
        >
          <span style="background: #ffd700; padding: 0 4px">A</span>
        </button>
      </div>

      <div class="toolbar-divider"></div>

      <div class="toolbar-group">
        <button
          @click="editor.chain().focus().undo().run()"
          :disabled="!editor.can().undo()"
          title="Undo"
          type="button"
        >
          ↶
        </button>
        <button
          @click="editor.chain().focus().redo().run()"
          :disabled="!editor.can().redo()"
          title="Redo"
          type="button"
        >
          ↷
        </button>
      </div>
    </div>

    <div v-if="editor" class="editor-content">
      <EditorContent :editor="editor" />
    </div>
    <div v-else class="editor-loading">Loading editor...</div>
  </div>
</template>

<style scoped>
.tiptap-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e1e4e8;
  align-items: center;
}

.toolbar-group {
  display: flex;
  gap: 0.25rem;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: #e1e4e8;
}

.toolbar button {
  padding: 0.375rem 0.625rem;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #24292e;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar button:hover:not(:disabled) {
  background: #f1f8ff;
  border-color: #0366d6;
}

.toolbar button.is-active {
  background: #0366d6;
  color: white;
  border-color: #0366d6;
}

.toolbar button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.editor-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}

.editor-content :deep(.ProseMirror) {
  min-height: 100%;
  outline: none;
}

.editor-content :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  color: #adb5bd;
  pointer-events: none;
  height: 0;
}

.editor-content :deep(.ProseMirror) {
  font-size: 1rem;
  line-height: 1.7;
  color: #24292e;
}

.editor-content :deep(.ProseMirror h1) {
  font-size: 2rem;
  font-weight: 700;
  margin: 1.5rem 0 1rem 0;
  line-height: 1.2;
}

.editor-content :deep(.ProseMirror h2) {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 1.25rem 0 0.75rem 0;
  line-height: 1.3;
}

.editor-content :deep(.ProseMirror h3) {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 1rem 0 0.5rem 0;
  line-height: 1.4;
}

.editor-content :deep(.ProseMirror p) {
  margin: 0.75rem 0;
}

.editor-content :deep(.ProseMirror ul),
.editor-content :deep(.ProseMirror ol) {
  padding-left: 1.5rem;
  margin: 0.75rem 0;
}

.editor-content :deep(.ProseMirror li) {
  margin: 0.25rem 0;
}

.editor-content :deep(.ProseMirror code) {
  background: #f6f8fa;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  font-size: 0.875em;
  font-family: 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo', monospace;
}

.editor-content :deep(.ProseMirror pre) {
  background: #24292e;
  color: #e1e4e8;
  padding: 1rem;
  border-radius: 6px;
  margin: 1rem 0;
  overflow-x: auto;
}

.editor-content :deep(.ProseMirror pre code) {
  background: none;
  padding: 0;
  color: inherit;
}

.editor-content :deep(.ProseMirror blockquote) {
  border-left: 3px solid #dfe2e5;
  padding-left: 1rem;
  margin: 1rem 0;
  color: #586069;
}

.editor-content :deep(.ProseMirror hr) {
  border: none;
  border-top: 2px solid #e1e4e8;
  margin: 2rem 0;
}

.editor-content :deep(.ProseMirror mark) {
  background: #ffd700;
  padding: 0.125rem 0.25rem;
  border-radius: 2px;
}

.editor-content :deep(.ProseMirror .token) {
  background: #e1f5fe;
  color: #0277bd;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  font-weight: 500;
  font-size: 0.9em;
  border: 1px solid #b3e5fc;
}

.editor-loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #959da5;
  font-size: 1rem;
}

.editor-content :deep(.editor-prose) {
  min-height: 100%;
  outline: none;
}
</style>
