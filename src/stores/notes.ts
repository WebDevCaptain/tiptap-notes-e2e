import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

export interface Note {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
}

export interface Token {
  id: string
  label: string
  value: string
}

// LocalStorage keys
const NOTES_STORAGE_KEY = 'notes-app-notes'
const TOKENS_STORAGE_KEY = 'notes-app-tokens'
const CURRENT_NOTE_STORAGE_KEY = 'notes-app-current-note'

// Helper functions for localStorage
function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key)
    if (item) {
      return JSON.parse(item, (key, value) => {
        // Convert date strings back to Date objects
        if (key === 'createdAt' || key === 'updatedAt') {
          return new Date(value)
        }
        return value
      })
    }
  } catch (error) {
    console.error(`Error loading ${key} from localStorage:`, error)
  }
  return defaultValue
}

function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error)
  }
}

export const useNotesStore = defineStore('notes', () => {
  // Load initial state from localStorage
  const notes = ref<Note[]>(loadFromLocalStorage(NOTES_STORAGE_KEY, []))
  const currentNoteId = ref<string | null>(
    loadFromLocalStorage(CURRENT_NOTE_STORAGE_KEY, null),
  )
  const tokens = ref<Token[]>(
    loadFromLocalStorage(TOKENS_STORAGE_KEY, [
      { id: 'date', label: 'Current Date', value: new Date().toLocaleDateString() },
      { id: 'time', label: 'Current Time', value: new Date().toLocaleTimeString() },
      { id: 'username', label: 'Username', value: 'User' },
    ]),
  )

  // Watch for changes and save to localStorage
  watch(
    notes,
    (newNotes) => {
      saveToLocalStorage(NOTES_STORAGE_KEY, newNotes)
    },
    { deep: true },
  )

  watch(currentNoteId, (newId) => {
    saveToLocalStorage(CURRENT_NOTE_STORAGE_KEY, newId)
  })

  watch(
    tokens,
    (newTokens) => {
      saveToLocalStorage(TOKENS_STORAGE_KEY, newTokens)
    },
    { deep: true },
  )

  // Computed
  const currentNote = computed(() => {
    if (!currentNoteId.value) return null
    return notes.value.find((note) => note.id === currentNoteId.value) || null
  })

  const sortedNotes = computed(() => {
    return [...notes.value].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
  })

  // Actions
  function createNote() {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: 'Untitled Note',
      content: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    notes.value.push(newNote)
    currentNoteId.value = newNote.id
    return newNote
  }

  function updateNote(id: string, updates: Partial<Omit<Note, 'id' | 'createdAt' | 'updatedAt'>>) {
    const index = notes.value.findIndex((note) => note.id === id)
    if (index !== -1) {
      const existingNote = notes.value[index]
      if (existingNote) {
        notes.value[index] = {
          id: existingNote.id,
          title: updates.title ?? existingNote.title,
          content: updates.content ?? existingNote.content,
          createdAt: existingNote.createdAt,
          updatedAt: new Date(),
        }
      }
    }
  }

  function deleteNote(id: string) {
    const index = notes.value.findIndex((note) => note.id === id)
    if (index !== -1) {
      notes.value.splice(index, 1)
      if (currentNoteId.value === id) {
        currentNoteId.value = notes.value.length > 0 && notes.value[0] ? notes.value[0].id : null
      }
    }
  }

  function setCurrentNote(id: string | null) {
    currentNoteId.value = id
  }

  function updateTokenValue(tokenId: string, value: string) {
    const token = tokens.value.find((t) => t.id === tokenId)
    if (token) {
      token.value = value
    }
  }

  function addToken(label: string, value: string) {
    const newToken: Token = {
      id: crypto.randomUUID(),
      label,
      value,
    }
    tokens.value.push(newToken)
    return newToken
  }

  function deleteToken(id: string) {
    const index = tokens.value.findIndex((t) => t.id === id)
    if (index !== -1) {
      tokens.value.splice(index, 1)
    }
  }

  function clearAllNotes() {
    if (confirm('Are you sure you want to delete all notes? This cannot be undone.')) {
      notes.value = []
      currentNoteId.value = null
      localStorage.removeItem(NOTES_STORAGE_KEY)
      localStorage.removeItem(CURRENT_NOTE_STORAGE_KEY)
    }
  }

  // Initialize with a sample note if no notes exist
  if (notes.value.length === 0) {
    createNote()
  }

  return {
    notes,
    currentNoteId,
    currentNote,
    sortedNotes,
    tokens,
    createNote,
    updateNote,
    deleteNote,
    setCurrentNote,
    updateTokenValue,
    addToken,
    deleteToken,
    clearAllNotes,
  }
})
