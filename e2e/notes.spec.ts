import { test, expect, type Page } from '@playwright/test'
import { NotesPage } from './page-objects/NotesPage'
import { EditorPage } from './page-objects/EditorPage'
import { clearStorage, waitForAutoSave } from './fixtures/test-helpers'

test.describe('Notes Management', () => {
  let notesPage: NotesPage
  let editorPage: EditorPage

  test.beforeEach(async ({ page }) => {
    notesPage = new NotesPage(page)
    editorPage = new EditorPage(page)

    // Clear storage before each test
    await notesPage.goto()
    await clearStorage(page)
    await page.reload()
  })

  test.describe('Create Notes', () => {
    test('should create a default note on first visit', async () => {
      const count = await notesPage.getNoteCount()
      expect(count).toBe(1)
    })

    test('should create a new note when clicking New button', async () => {
      const initialCount = await notesPage.getNoteCount()
      await notesPage.createNote()

      const newCount = await notesPage.getNoteCount()
      expect(newCount).toBe(initialCount + 1)
    })

    test('should select newly created note automatically', async () => {
      await notesPage.createNote()
      await expect(notesPage.noteTitle).toBeVisible()
      await expect(notesPage.noteTitle).toHaveValue('Untitled Note')
    })

    test('should show new note at the top of the list', async () => {
      // Create a note and give it a custom title
      await notesPage.setNoteTitle('First Note')
      await waitForAutoSave(notesPage.page)

      // Create another note
      await notesPage.createNote()
      await notesPage.setNoteTitle('Second Note')
      await waitForAutoSave(notesPage.page)

      const titles = await notesPage.getNoteTitles()
      expect(titles[0]).toBe('Second Note')
      expect(titles[1]).toBe('First Note')
    })

    test('should increment notes count correctly', async () => {
      const initialCount = await notesPage.getNoteCount()

      await notesPage.createNote()
      expect(await notesPage.getNoteCount()).toBe(initialCount + 1)

      await notesPage.createNote()
      expect(await notesPage.getNoteCount()).toBe(initialCount + 2)
    })

    test('new note should have default title "Untitled Note"', async () => {
      await notesPage.createNote()
      await expect(notesPage.noteTitle).toHaveValue('Untitled Note')
    })
  })

  test.describe('View/Select Notes', () => {
    test.beforeEach(async () => {
      // Create a few test notes
      await notesPage.setNoteTitle('Note 1')
      await editorPage.typeInEditor('Content 1')
      await waitForAutoSave(notesPage.page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Note 2')
      await editorPage.typeInEditor('Content 2')
      await waitForAutoSave(notesPage.page)
    })

    test('should open note when clicked in list', async () => {
      await notesPage.selectNoteByTitle('Note 1')
      await expect(notesPage.noteTitle).toHaveValue('Note 1')
    })

    test('should show active state on selected note', async () => {
      await notesPage.selectNoteByTitle('Note 1')
      const isActive = await notesPage.isNoteActive('Note 1')
      expect(isActive).toBe(true)
    })

    test('should load note content in editor', async () => {
      await notesPage.selectNoteByTitle('Note 1')
      const content = await editorPage.getEditorText()
      expect(content).toContain('Content 1')
    })

    test('should display created and updated timestamps', async () => {
      await expect(notesPage.createdDate).toBeVisible()
      await expect(notesPage.updatedDate).toBeVisible()
    })

    test('should show note preview in list', async () => {
      const preview = await notesPage.getNotePreview('Note 1')
      expect(preview).toContain('Content 1')
    })
  })

  test.describe('Update Notes', () => {
    test.beforeEach(async () => {
      await notesPage.setNoteTitle('Test Note')
      await waitForAutoSave(notesPage.page)
    })

    test('should update note title after typing', async () => {
      await notesPage.setNoteTitle('Updated Title')
      await waitForAutoSave(notesPage.page)

      await notesPage.page.reload()
      await notesPage.selectNoteByTitle('Updated Title')
      await expect(notesPage.noteTitle).toHaveValue('Updated Title')
    })

    test('should update note content after typing', async () => {
      await editorPage.typeInEditor('My test content')
      await waitForAutoSave(notesPage.page)

      await notesPage.page.reload()
      const content = await editorPage.getEditorText()
      expect(content).toContain('My test content')
    })

    test('should show save indicator during save', async () => {
      await editorPage.typeInEditor('New content')

      // Should show "Saved" eventually
      await expect(notesPage.saveIndicator).toContainText('Saved', { timeout: 2000 })
    })

    test('should default empty title to "Untitled Note"', async () => {
      await notesPage.setNoteTitle('')
      await waitForAutoSave(notesPage.page)

      const titles = await notesPage.getNoteTitles()
      expect(titles).toContain('Untitled Note')
    })

    test('should handle special characters in title', async () => {
      const specialTitle = 'Test < > & " \' Title'
      await notesPage.setNoteTitle(specialTitle)
      await waitForAutoSave(notesPage.page)

      await notesPage.page.reload()
      await notesPage.selectNoteByTitle(specialTitle)
      await expect(notesPage.noteTitle).toHaveValue(specialTitle)
    })

    test('should handle very long titles', async () => {
      const longTitle = 'A'.repeat(200)
      await notesPage.setNoteTitle(longTitle)
      await waitForAutoSave(notesPage.page)

      await expect(notesPage.noteTitle).toHaveValue(longTitle)
    })
  })

  test.describe('Delete Notes', () => {
    test.beforeEach(async () => {
      await notesPage.setNoteTitle('Note to Delete')
      await waitForAutoSave(notesPage.page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Note to Keep')
      await waitForAutoSave(notesPage.page)
    })

    test('should show confirmation dialog when deleting from list', async ({ page }) => {
      page.on('dialog', (dialog) => {
        expect(dialog.message()).toContain('Are you sure')
        dialog.accept()
      })

      await notesPage.deleteNoteFromList('Note to Delete')
    })

    test('should remove note from list after deletion', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      const initialCount = await notesPage.getNoteCount()
      await notesPage.deleteNoteFromList('Note to Delete')

      const newCount = await notesPage.getNoteCount()
      expect(newCount).toBe(initialCount - 1)

      const titles = await notesPage.getNoteTitles()
      expect(titles).not.toContain('Note to Delete')
    })

    test('should keep note when deletion is canceled', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.dismiss())

      const initialCount = await notesPage.getNoteCount()
      await notesPage.deleteNoteFromList('Note to Delete')

      const newCount = await notesPage.getNoteCount()
      expect(newCount).toBe(initialCount)
    })

    test('should delete note from editor header button', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      await notesPage.selectNoteByTitle('Note to Delete')
      await notesPage.deleteCurrentNote()

      const titles = await notesPage.getNoteTitles()
      expect(titles).not.toContain('Note to Delete')
    })

    test('should select next note after deleting current note', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      await notesPage.selectNoteByTitle('Note to Keep')
      await notesPage.deleteCurrentNote()

      // Should auto-select the remaining note
      await expect(notesPage.noteTitle).toBeVisible()
      await expect(notesPage.noteTitle).toHaveValue('Note to Delete')
    })

    test('should decrement notes count after deletion', async ({ page }) => {
      page.on('dialog', (dialog) => dialog.accept())

      const initialCount = await notesPage.getNoteCount()
      await notesPage.deleteNoteFromList('Note to Delete')

      const newCount = await notesPage.getNoteCount()
      expect(newCount).toBe(initialCount - 1)
    })
  })

  test.describe('Notes List Display', () => {
    test('should sort notes by most recently updated first', async () => {
      // Create first note
      await notesPage.setNoteTitle('First Created')
      await editorPage.typeInEditor('Content 1')
      await waitForAutoSave(notesPage.page)

      // Create second note
      await notesPage.createNote()
      await notesPage.setNoteTitle('Second Created')
      await editorPage.typeInEditor('Content 2')
      await waitForAutoSave(notesPage.page)

      // Update first note (should move to top)
      await notesPage.selectNoteByTitle('First Created')
      await editorPage.typeInEditor('Updated content')
      await waitForAutoSave(notesPage.page)

      const titles = await notesPage.getNoteTitles()
      expect(titles[0]).toBe('First Created')
    })

    test('should truncate long previews to 60 characters', async () => {
      const longContent = 'A'.repeat(100)
      await notesPage.setNoteTitle('Long Content Note')
      await editorPage.typeInEditor(longContent)
      await waitForAutoSave(notesPage.page)

      const preview = await notesPage.getNotePreview('Long Content Note')
      expect(preview).toContain('...')
      expect(preview!.length).toBeLessThan(longContent.length)
    })

    test('should strip HTML tags from preview', async () => {
      await notesPage.setNoteTitle('Bold Note')
      await editorPage.clearEditor()
      await editorPage.toggleBold()
      await editorPage.page.keyboard.type('Bold text')
      await waitForAutoSave(notesPage.page)

      const preview = await notesPage.getNotePreview('Bold Note')
      expect(preview).toContain('Bold text')
      expect(preview).not.toContain('<strong>')
    })

    test('should show "No content" for empty notes', async () => {
      // Note has no content
      const preview = await notesPage.getNotePreview('Untitled Note')
      expect(preview).toBe('No content')
    })
  })

  test.describe('Empty States', () => {
    test('should show empty editor state when no note selected', async ({ page }) => {
      // Delete all notes
      await clearStorage(page)
      await page.reload()

      page.on('dialog', (dialog) => dialog.accept())

      // Delete the default note
      const deleteBtn = await notesPage.getNoteItems().then((items) => items.locator('.btn-delete').first())
      await deleteBtn.click()

      await expect(notesPage.emptyEditorState).toBeVisible()
      await expect(notesPage.emptyEditorState).toContainText('No Note Selected')
    })

    test('should show empty state message when no notes exist', async ({ page }) => {
      await clearStorage(page)
      await page.reload()

      page.on('dialog', (dialog) => dialog.accept())

      // Delete the default note
      const noteItems = await notesPage.getNoteItems()
      const count = await noteItems.count()

      for (let i = 0; i < count; i++) {
        const deleteBtn = noteItems.first().locator('.btn-delete')
        await deleteBtn.click()
      }

      await expect(notesPage.emptyNotesState).toBeVisible()
      await expect(notesPage.emptyNotesState).toContainText('No notes yet')
    })
  })

  test.describe('Edge Cases', () => {
    test('should handle creating many notes (50+)', async () => {
      // Create 50 additional notes
      for (let i = 1; i <= 50; i++) {
        await notesPage.createNote()
        await notesPage.setNoteTitle(`Note ${i}`)
      }

      const count = await notesPage.getNoteCount()
      expect(count).toBeGreaterThanOrEqual(50)
    })

    test('should handle very long note content', async () => {
      const longContent = 'Lorem ipsum dolor sit amet. '.repeat(400) // ~11,000 chars
      await editorPage.typeInEditor(longContent)
      await waitForAutoSave(notesPage.page)

      await notesPage.page.reload()
      const content = await editorPage.getEditorText()
      expect(content).toContain('Lorem ipsum')
    })

    test('should scroll notes list when many notes exist', async () => {
      // Create many notes to trigger scrolling
      for (let i = 1; i <= 30; i++) {
        await notesPage.createNote()
        await notesPage.setNoteTitle(`Test Note ${i}`)
      }

      // Notes list should be scrollable
      const notesList = notesPage.notesList
      const isScrollable = await notesList.evaluate((el) => el.scrollHeight > el.clientHeight)
      expect(isScrollable).toBe(true)
    })
  })
})
