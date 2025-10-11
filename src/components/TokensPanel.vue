<script setup lang="ts">
import { ref } from 'vue'
import { useNotesStore } from '@/stores/notes'

const notesStore = useNotesStore()

const emit = defineEmits<{
  insertToken: [tokenId: string]
}>()

const showAddForm = ref(false)
const newTokenId = ref('')
const newTokenLabel = ref('')
const newTokenValue = ref('')
const editingTokenId = ref<string | null>(null)
const editingValue = ref('')

function insertToken(tokenId: string) {
  emit('insertToken', tokenId)
}

function handleAddToken() {
  const id = newTokenId.value.trim()
  const label = newTokenLabel.value.trim()
  const value = newTokenValue.value.trim()

  if (id && label && value) {
    // Check if token ID already exists
    if (notesStore.tokens.find((t) => t.id === id)) {
      alert('Token ID already exists! Please use a different ID.')
      return
    }

    // Create token with custom ID
    const newToken = notesStore.addToken(label, value)
    if (newToken) {
      newToken.id = id
    }

    newTokenId.value = ''
    newTokenLabel.value = ''
    newTokenValue.value = ''
    showAddForm.value = false
  }
}

function handleDeleteToken(id: string) {
  const token = notesStore.tokens.find((t) => t.id === id)
  if (token && confirm(`Delete token "${token.label}" ({{ ${id} }})?`)) {
    notesStore.deleteToken(id)
  }
}

function startEditing(tokenId: string) {
  const token = notesStore.tokens.find((t) => t.id === tokenId)
  if (token) {
    editingTokenId.value = tokenId
    editingValue.value = token.value
  }
}

function saveEdit() {
  if (editingTokenId.value && editingValue.value.trim()) {
    notesStore.updateTokenValue(editingTokenId.value, editingValue.value.trim())
    editingTokenId.value = null
    editingValue.value = ''
  }
}

function cancelEdit() {
  editingTokenId.value = null
  editingValue.value = ''
}

function refreshDynamicTokens() {
  // Update time-based tokens
  notesStore.updateTokenValue('date', new Date().toLocaleDateString())
  notesStore.updateTokenValue('time', new Date().toLocaleTimeString())
}
</script>

<template>
  <div class="tokens-panel">
    <div class="tokens-header">
      <h3>Tokens</h3>
      <button class="btn-add" @click="showAddForm = !showAddForm" :title="showAddForm ? 'Cancel' : 'Add new token'">
        <span v-if="showAddForm">✕</span>
        <span v-else>+</span>
      </button>
    </div>

    <div v-if="showAddForm" class="add-form">
      <input
        v-model="newTokenId"
        type="text"
        placeholder="Token ID (e.g., phoneNo)"
        class="form-input"
        @keyup.enter="handleAddToken"
        autofocus
      />
      <input
        v-model="newTokenLabel"
        type="text"
        placeholder="Display Label (e.g., Phone Number)"
        class="form-input"
        @keyup.enter="handleAddToken"
      />
      <input
        v-model="newTokenValue"
        type="text"
        placeholder="Value (e.g., 9000187654)"
        class="form-input"
        @keyup.enter="handleAddToken"
      />
      <button class="btn-save" @click="handleAddToken">Add Token</button>
    </div>

    <div class="tokens-list">
      <div v-for="token in notesStore.tokens" :key="token.id" class="token-card">
        <div class="token-card-header">
          <span class="token-label">{{ token.label }}</span>
          <button
            v-if="!['date', 'time', 'username'].includes(token.id)"
            class="btn-delete"
            @click="handleDeleteToken(token.id)"
            title="Delete token"
          >
            ✕
          </button>
          <button
            v-else
            class="btn-refresh"
            @click="refreshDynamicTokens"
            title="Refresh value"
          >
            ↻
          </button>
        </div>

        <div class="token-syntax">
          <code v-text="`{{ ${token.id} }}`"></code>
        </div>

        <div v-if="editingTokenId === token.id" class="token-edit">
          <input
            v-model="editingValue"
            type="text"
            class="edit-input"
            @keyup.enter="saveEdit"
            @keyup.esc="cancelEdit"
            placeholder="Enter value"
            autofocus
          />
          <div class="edit-buttons">
            <button class="btn-save-edit" @click="saveEdit" title="Save">✓</button>
            <button class="btn-cancel-edit" @click="cancelEdit" title="Cancel">✕</button>
          </div>
        </div>
        <div v-else class="token-value" @click="startEditing(token.id)">
          <span class="value-text">{{ token.value }}</span>
          <span class="edit-hint">Click to edit</span>
        </div>
      </div>

      <div v-if="notesStore.tokens.length === 0" class="empty-state">
        <div class="empty-icon">📝</div>
        <p class="empty-title">No tokens yet</p>
        <p class="empty-hint">Create tokens to use dynamic values</p>
        <p class="empty-example">
          Type <code v-text="'{{ tokenName }}'"></code> in your notes
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tokens-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fafbfc;
}

.tokens-header {
  padding: 1rem 1.25rem;
  background: white;
  border-bottom: 1px solid #e1e4e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}

.tokens-header h3 {
  margin: 0;
  font-size: 0.875rem;
  color: #586069;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-add {
  width: 28px;
  height: 28px;
  padding: 0;
  background: #0366d6;
  border: none;
  border-radius: 6px;
  font-size: 1.125rem;
  color: white;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 300;
}

.btn-add:hover {
  background: #0256c7;
  transform: scale(1.05);
}

.btn-add:active {
  transform: scale(0.98);
}

.add-form {
  padding: 1rem 1.25rem;
  background: #f6f8fa;
  border-bottom: 1px solid #e1e4e8;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5da;
  border-radius: 6px;
  font-size: 0.8125rem;
  transition: all 0.2s;
  font-family: inherit;
  background: white;
}

.form-input:focus {
  outline: none;
  border-color: #0366d6;
  box-shadow: 0 0 0 3px rgba(3, 102, 214, 0.1);
}

.form-input::placeholder {
  color: #959da5;
}

.btn-save {
  padding: 0.625rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-save:hover {
  background: #22863a;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-save:active {
  transform: translateY(0);
}

.tokens-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.token-card {
  background: white;
  border: 1px solid #e1e4e8;
  border-radius: 8px;
  padding: 0.875rem;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.token-card:hover {
  border-color: #c8ccd0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.token-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.token-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #24292e;
  flex: 1;
  line-height: 1.3;
}

.token-syntax {
  margin: 0;
}

.token-syntax code {
  font-size: 0.75rem;
  color: #0366d6;
  background: #f1f8ff;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', 'Consolas', monospace;
  font-weight: 500;
  display: inline-block;
}

.token-value {
  background: #f6f8fa;
  padding: 0.625rem 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  border: 1px solid transparent;
}

.token-value:hover {
  background: #e8f4ff;
  border-color: #c8e1ff;
}

.value-text {
  font-size: 0.8125rem;
  color: #24292e;
  word-break: break-word;
  line-height: 1.4;
  font-weight: 500;
}

.edit-hint {
  font-size: 0.6875rem;
  color: #959da5;
  font-style: italic;
}

.token-edit {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}

.edit-input {
  flex: 1;
  padding: 0.625rem 0.75rem;
  border: 1px solid #0366d6;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-family: inherit;
  background: white;
  box-shadow: 0 0 0 3px rgba(3, 102, 214, 0.1);
}

.edit-input:focus {
  outline: none;
  border-color: #0256c7;
}

.edit-buttons {
  display: flex;
  gap: 0.375rem;
}

.btn-save-edit,
.btn-cancel-edit {
  width: 32px;
  height: auto;
  padding: 0;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.btn-save-edit {
  background: #28a745;
  color: white;
}

.btn-save-edit:hover {
  background: #22863a;
}

.btn-cancel-edit {
  background: #e1e4e8;
  color: #586069;
}

.btn-cancel-edit:hover {
  background: #d1d5da;
}

.btn-delete,
.btn-refresh {
  width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: none;
  color: #959da5;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.btn-delete:hover {
  background: #ffeef0;
  color: #d73a49;
}

.btn-refresh:hover {
  background: #f1f8ff;
  color: #0366d6;
}

.empty-state {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #959da5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.empty-icon {
  font-size: 2.5rem;
  opacity: 0.5;
  margin-bottom: 0.5rem;
}

.empty-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #586069;
}

.empty-hint {
  margin: 0;
  font-size: 0.8125rem;
  color: #959da5;
  line-height: 1.5;
}

.empty-example {
  margin: 0.5rem 0 0 0;
  padding: 0.625rem 0.875rem;
  background: #f6f8fa;
  border-radius: 6px;
  font-size: 0.75rem;
  color: #24292e;
  border: 1px solid #e1e4e8;
}

.empty-example code {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', 'Consolas', monospace;
  color: #0366d6;
  font-weight: 500;
}
</style>
