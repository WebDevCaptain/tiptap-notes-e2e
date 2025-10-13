import { Page, Locator, expect } from '@playwright/test'

export class NotesPage {
  readonly page: Page

  // Notes List
  readonly notesHeader: Locator
  readonly notesCount: Locator
  readonly newNoteButton: Locator
  readonly notesList: Locator
  readonly emptyNotesState: Locator

  // Note Editor
  readonly noteTitle: Locator
  readonly deleteNoteButton: Locator
  readonly saveIndicator: Locator
  readonly createdDate: Locator
  readonly updatedDate: Locator
  readonly emptyEditorState: Locator

  constructor(page: Page) {
    this.page = page

    // Notes List selectors
    this.notesHeader = page.locator('.notes-header h2')
    this.notesCount = this.notesHeader
    this.newNoteButton = page.locator('.btn-new')
    this.notesList = page.locator('.notes-items')
    this.emptyNotesState = page.locator('.notes-items .empty-state')

    // Editor selectors
    this.noteTitle = page.locator('.note-title-input')
    this.deleteNoteButton = page.locator('.btn-delete-note')
    this.saveIndicator = page.locator('.save-indicator')
    this.createdDate = page.locator('.note-meta .meta-item').first()
    this.updatedDate = page.locator('.note-meta .meta-item').nth(1)
    this.emptyEditorState = page.locator('.empty-editor')
  }

  async goto() {
    await this.page.goto('/')
  }

  async createNote() {
    await this.newNoteButton.click()
  }

  async getNoteItems() {
    return this.page.locator('.note-item')
  }

  async getNoteByTitle(title: string) {
    return this.page.locator('.note-item', { hasText: title })
  }

  async selectNoteByTitle(title: string) {
    const note = await this.getNoteByTitle(title)
    await note.click()
  }

  async selectNoteByIndex(index: number) {
    const notes = await this.getNoteItems()
    await notes.nth(index).click()
  }

  async deleteNoteFromList(title: string) {
    const note = await this.getNoteByTitle(title)
    const deleteBtn = note.locator('.btn-delete')
    await deleteBtn.click()
  }

  async deleteCurrentNote() {
    await this.deleteNoteButton.click()
  }

  async setNoteTitle(title: string) {
    await this.noteTitle.fill(title)
  }

  async getNoteCount(): Promise<number> {
    const text = await this.notesCount.textContent()
    const match = text?.match(/Notes \((\d+)\)/)
    return match ? parseInt(match[1], 10) : 0
  }

  async waitForSaveComplete() {
    // Wait for "Saving..." to appear and then "Saved" to appear
    await expect(this.saveIndicator).toContainText('Saved', { timeout: 2000 })
  }

  async getNoteTitles(): Promise<string[]> {
    const noteItems = await this.getNoteItems()
    const count = await noteItems.count()
    const titles: string[] = []

    for (let i = 0; i < count; i++) {
      const title = await noteItems.nth(i).locator('.note-title').textContent()
      if (title) titles.push(title)
    }

    return titles
  }

  async getNotePreview(title: string): Promise<string | null> {
    const note = await this.getNoteByTitle(title)
    return note.locator('.note-preview').textContent()
  }

  async isNoteActive(title: string): Promise<boolean> {
    const note = await this.getNoteByTitle(title)
    const className = await note.getAttribute('class')
    return className?.includes('active') ?? false
  }
}
