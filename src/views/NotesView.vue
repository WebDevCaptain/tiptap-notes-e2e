<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useNotesStore } from '@/stores/notes'
import NotesList from '@/components/NotesList.vue'
import TiptapEditor from '@/components/TiptapEditor.vue'
import TokensPanel from '@/components/TokensPanel.vue'

const notesStore = useNotesStore()
const editorRef = ref<InstanceType<typeof TiptapEditor> | null>(null)
const titleInput = ref<HTMLInputElement | null>(null)

const localTitle = ref('')
const localContent = ref('')
const isSaving = ref(false)

// Watch for current note changes
watch(
  () => notesStore.currentNote,
  (note) => {
    if (note) {
      localTitle.value = note.title
      localContent.value = note.content
    } else {
      localTitle.value = ''
      localContent.value = ''
    }
  },
  { immediate: true },
)

// Debounced save with visual feedback
let saveTimeout: number | null = null
function saveNote() {
  if (notesStore.currentNote) {
    isSaving.value = true
    if (saveTimeout) {
      clearTimeout(saveTimeout)
    }
    saveTimeout = window.setTimeout(() => {
      if (notesStore.currentNote) {
        notesStore.updateNote(notesStore.currentNote.id, {
          title: localTitle.value || 'Untitled Note',
          content: localContent.value,
        })
        isSaving.value = false
      }
    }, 500)
  }
}

watch([localTitle, localContent], () => {
  saveNote()
})

function handleDeleteCurrentNote() {
  if (notesStore.currentNote) {
    if (confirm(`Delete "${notesStore.currentNote.title}"?`)) {
      notesStore.deleteNote(notesStore.currentNote.id)
    }
  }
}

function handleInsertToken(tokenId: string) {
  editorRef.value?.insertToken(tokenId)
}

const hasNote = computed(() => notesStore.currentNote !== null)
</script>

<template>
  <div class="notes-view">
    <div class="notes-sidebar">
      <NotesList />
    </div>

    <div class="notes-editor">
      <div v-if="notesStore.currentNote" class="editor-container">
        <div class="note-header">
          <div class="title-row">
            <input
              ref="titleInput"
              v-model="localTitle"
              type="text"
              class="note-title-input"
              placeholder="Untitled Note"
            />
            <button
              class="btn-delete-note"
              @click="handleDeleteCurrentNote"
              title="Delete this note"
            >
              🗑️ Delete
            </button>
          </div>
          <div class="note-meta">
            <span class="meta-item">
              Created: {{ new Date(notesStore.currentNote.createdAt).toLocaleDateString() }}
            </span>
            <span class="meta-item">
              Updated: {{ new Date(notesStore.currentNote.updatedAt).toLocaleString() }}
            </span>
            <span class="meta-item save-indicator" :class="{ saving: isSaving }">
              {{ isSaving ? '💾 Saving...' : '✓ Saved' }}
            </span>
          </div>
        </div>

        <TiptapEditor ref="editorRef" v-model="localContent" placeholder="Start writing..." />
      </div>

      <div v-else class="empty-editor">
        <div class="empty-content">
          <svg
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="12" y1="18" x2="12" y2="12" />
            <line x1="9" y1="15" x2="15" y2="15" />
          </svg>
          <h2>No Note Selected</h2>
          <p>Select a note from the sidebar or create a new one to get started</p>
        </div>
      </div>
    </div>

    <div class="tokens-sidebar">
      <TokensPanel @insert-token="handleInsertToken" />
    </div>
  </div>
</template>

<style scoped>
.notes-view {
  display: grid;
  grid-template-columns: 300px 1fr 280px;
  height: 100vh;
  background: white;
}

.notes-sidebar {
  overflow: hidden;
}

.notes-editor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-left: 1px solid #e1e4e8;
  border-right: 1px solid #e1e4e8;
}

.editor-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.note-header {
  padding: 1.5rem 2rem 1rem 2rem;
  border-bottom: 1px solid #e1e4e8;
  background: white;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.note-title-input {
  flex: 1;
  padding: 0.5rem 0;
  border: none;
  font-size: 2rem;
  font-weight: 700;
  color: #24292e;
  outline: none;
  background: transparent;
}

.note-title-input::placeholder {
  color: #959da5;
}

.btn-delete-note {
  padding: 0.5rem 1rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 6px;
  color: #d73a49;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-delete-note:hover {
  background: #fdd;
  border-color: #d73a49;
}

.note-meta {
  display: flex;
  gap: 1.5rem;
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: #959da5;
}

.meta-item {
  display: flex;
  align-items: center;
}

.save-indicator {
  color: #28a745;
  font-weight: 500;
}

.save-indicator.saving {
  color: #0366d6;
}

.empty-editor {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
}

.empty-content {
  text-align: center;
  color: #959da5;
  max-width: 400px;
  padding: 2rem;
}

.empty-content svg {
  margin: 0 auto 1.5rem;
  opacity: 0.5;
}

.empty-content h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  color: #586069;
}

.empty-content p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
}

.tokens-sidebar {
  overflow: hidden;
}

@media (max-width: 1200px) {
  .notes-view {
    grid-template-columns: 280px 1fr 260px;
  }
}

@media (max-width: 900px) {
  .notes-view {
    grid-template-columns: 250px 1fr;
  }

  .tokens-sidebar {
    display: none;
  }
}

@media (max-width: 600px) {
  .notes-view {
    grid-template-columns: 1fr;
  }

  .notes-sidebar {
    display: none;
  }
}
</style>
