<script setup lang="ts">
import { useNotesStore } from '@/stores/notes'

const notesStore = useNotesStore()

function selectNote(id: string) {
  notesStore.setCurrentNote(id)
}

function handleDelete(id: string, event: Event) {
  event.stopPropagation()
  if (confirm('Are you sure you want to delete this note?')) {
    notesStore.deleteNote(id)
  }
}

function formatDate(date: Date) {
  const d = new Date(date)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - d.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
}

function getPreview(content: string) {
  // Strip HTML tags and get first 60 characters
  const text = content.replace(/<[^>]*>/g, '').trim()
  return text.length > 60 ? text.substring(0, 60) + '...' : text || 'No content'
}
</script>

<template>
  <div class="notes-list">
    <div class="notes-header">
      <h2>Notes ({{ notesStore.notes.length }})</h2>
      <button class="btn-new" @click="notesStore.createNote()" title="Create new note">
        <span class="icon">+</span>
        New
      </button>
    </div>

    <div class="notes-items">
      <div
        v-for="note in notesStore.sortedNotes"
        :key="note.id"
        class="note-item"
        :class="{ active: note.id === notesStore.currentNoteId }"
        @click="selectNote(note.id)"
      >
        <div class="note-content">
          <h3 class="note-title">{{ note.title }}</h3>
          <p class="note-preview">{{ getPreview(note.content) }}</p>
          <span class="note-date">{{ formatDate(note.updatedAt) }}</span>
        </div>
        <button class="btn-delete" @click="handleDelete(note.id, $event)" title="Delete note">
          <span class="icon">×</span>
        </button>
      </div>

      <div v-if="notesStore.sortedNotes.length === 0" class="empty-state">
        <p>No notes yet</p>
        <p class="hint">Create your first note to get started</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notes-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  border-right: 1px solid #e1e4e8;
}

.notes-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e1e4e8;
  background: white;
}

.notes-header h2 {
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  color: #24292e;
  font-weight: 600;
}

.btn-new {
  width: 100%;
  padding: 0.75rem;
  background: #0366d6;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: background 0.2s;
}

.btn-new:hover {
  background: #0256c7;
}

.btn-new .icon {
  font-size: 1.5rem;
  line-height: 1;
}

.notes-items {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.note-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 1rem;
  margin-bottom: 0.5rem;
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.note-item:hover {
  border-color: #0366d6;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.note-item.active {
  border-color: #0366d6;
  background: #f1f8ff;
}

.note-content {
  flex: 1;
  min-width: 0;
}

.note-title {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
  font-weight: 600;
  color: #24292e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.note-preview {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: #586069;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-date {
  font-size: 0.75rem;
  color: #959da5;
}

.btn-delete {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: none;
  color: #959da5;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-delete:hover {
  background: #fee;
  color: #d73a49;
}

.btn-delete .icon {
  font-size: 1.5rem;
  line-height: 1;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #959da5;
}

.empty-state p {
  margin: 0 0 0.5rem 0;
}

.empty-state .hint {
  font-size: 0.875rem;
}
</style>
