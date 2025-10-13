import { test, expect } from '@playwright/test'
import { NotesPage } from './page-objects/NotesPage'
import { EditorPage } from './page-objects/EditorPage'
import { TokensPage } from './page-objects/TokensPage'
import { clearStorage, waitForAutoSave, getLocalStorage } from './fixtures/test-helpers'

test.describe('Data Persistence', () => {
  let notesPage: NotesPage
  let editorPage: EditorPage
  let tokensPage: TokensPage

  test.beforeEach(async ({ page }) => {
    notesPage = new NotesPage(page)
    editorPage = new EditorPage(page)
    tokensPage = new TokensPage(page)

    await notesPage.goto()
    await clearStorage(page)
    await page.reload()
  })

  test.describe('LocalStorage Operations', () => {
    test('should save notes to localStorage', async ({ page }) => {
      await notesPage.setNoteTitle('Test Note')
      await editorPage.typeInEditor('Test Content')
      await waitForAutoSave(page)

      const notes = await getLocalStorage(page, 'notes-app-notes')
      expect(notes).toBeTruthy()
      expect(notes.length).toBeGreaterThan(0)
      expect(notes[0].title).toBe('Test Note')
    })

    test('should save tokens to localStorage', async ({ page }) => {
      await tokensPage.createToken('test', 'Test Token', 'Test Value')

      const tokens = await getLocalStorage(page, 'notes-app-tokens')
      expect(tokens).toBeTruthy()
      expect(tokens.some((t: any) => t.id === 'test')).toBe(true)
    })

    test('should save current note selection to localStorage', async ({ page }) => {
      await notesPage.setNoteTitle('Selected Note')
      await waitForAutoSave(page)

      const currentNoteId = await getLocalStorage(page, 'notes-app-current-note')
      expect(currentNoteId).toBeTruthy()
    })

    test('should update localStorage when note is edited', async ({ page }) => {
      await notesPage.setNoteTitle('Original Title')
      await waitForAutoSave(page)

      const notesBefore = await getLocalStorage(page, 'notes-app-notes')
      const noteId = notesBefore[0].id

      await notesPage.setNoteTitle('Updated Title')
      await waitForAutoSave(page)

      const notesAfter = await getLocalStorage(page, 'notes-app-notes')
      const updatedNote = notesAfter.find((n: any) => n.id === noteId)
      expect(updatedNote.title).toBe('Updated Title')
    })

    test('should remove note from localStorage when deleted', async ({ page }) => {
      await notesPage.setNoteTitle('To Be Deleted')
      await waitForAutoSave(page)

      page.on('dialog', (dialog) => dialog.accept())

      await notesPage.deleteCurrentNote()

      const notes = await getLocalStorage(page, 'notes-app-notes')
      expect(notes.some((n: any) => n.title === 'To Be Deleted')).toBe(false)
    })

    test('should remove token from localStorage when deleted', async ({ page }) => {
      await tokensPage.createToken('deletable', 'Deletable', 'Value')

      page.on('dialog', (dialog) => dialog.accept())
      await tokensPage.deleteToken('deletable')

      const tokens = await getLocalStorage(page, 'notes-app-tokens')
      expect(tokens.some((t: any) => t.id === 'deletable')).toBe(false)
    })
  })

  test.describe('State Persistence Across Reloads', () => {
    test('should restore notes after page reload', async ({ page }) => {
      await notesPage.setNoteTitle('Persistent Note')
      await editorPage.typeInEditor('Persistent Content')
      await waitForAutoSave(page)

      await page.reload()

      await expect(notesPage.noteTitle).toHaveValue('Persistent Note')
      const content = await editorPage.getEditorText()
      expect(content).toContain('Persistent Content')
    })

    test('should restore tokens after page reload', async ({ page }) => {
      await tokensPage.createToken('persist', 'Persistent Token', 'Persistent Value')

      await page.reload()

      const token = await tokensPage.getTokenCard('persist')
      await expect(token).toBeVisible()

      const value = await tokensPage.getTokenValue('persist')
      expect(value).toBe('Persistent Value')
    })

    test('should restore current note selection after reload', async ({ page }) => {
      await notesPage.setNoteTitle('Selected Note')
      await waitForAutoSave(page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Another Note')
      await waitForAutoSave(page)

      await notesPage.selectNoteByTitle('Selected Note')

      await page.reload()

      await expect(notesPage.noteTitle).toHaveValue('Selected Note')
    })

    test('should preserve multiple notes after reload', async ({ page }) => {
      await notesPage.setNoteTitle('Note 1')
      await waitForAutoSave(page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Note 2')
      await waitForAutoSave(page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Note 3')
      await waitForAutoSave(page)

      await page.reload()

      const count = await notesPage.getNoteCount()
      expect(count).toBe(3)
    })
  })

  test.describe('Data Integrity', () => {
    test('should preserve dates across reload', async ({ page }) => {
      await notesPage.setNoteTitle('Date Test')
      await waitForAutoSave(page)

      const notes = await getLocalStorage(page, 'notes-app-notes')
      const createdAt = notes[0].createdAt

      await page.reload()

      const notesAfter = await getLocalStorage(page, 'notes-app-notes')
      expect(notesAfter[0].createdAt).toBe(createdAt)
    })

    // TODO: Update to use format-then-type approach instead of type-select-format for bold
    test.skip('should preserve HTML formatting in content', async ({ page }) => {
      await editorPage.typeInEditor('Bold text')
      await editorPage.selectAllText()
      await editorPage.toggleBold()
      await waitForAutoSave(page)

      await page.reload()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<strong>')
    })

    test('should handle special characters in notes', async ({ page }) => {
      const specialText = 'Test <>&"\' special chars'
      await notesPage.setNoteTitle(specialText)
      await waitForAutoSave(page)

      await page.reload()

      await expect(notesPage.noteTitle).toHaveValue(specialText)
    })

    test('should handle very long content', async ({ page }) => {
      const longContent = 'Lorem ipsum dolor sit amet. '.repeat(400)
      await editorPage.typeInEditor(longContent)
      await waitForAutoSave(page)

      await page.reload()

      const content = await editorPage.getEditorText()
      expect(content).toContain('Lorem ipsum')
      expect(content!.length).toBeGreaterThan(10000)
    })

    test('should preserve token nodes in content', async ({ page }) => {
      await tokensPage.createToken('persist', 'Persist', 'Value')
      await editorPage.typeInEditor('Content {{ persist }} more')
      await waitForAutoSave(page)

      await page.reload()

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="persist"]')
      await expect(tokenNode).toBeVisible()
    })
  })

  test.describe('Debounced Save Behavior', () => {
    test('should respect debounce period for saves', async ({ page }) => {
      await editorPage.typeInEditor('Quick')
      await page.waitForTimeout(100)
      await editorPage.page.keyboard.type(' typing')
      await page.waitForTimeout(100)
      await editorPage.page.keyboard.type(' test')

      // Should show saving indicator
      await expect(notesPage.saveIndicator).toBeVisible()

      // Wait for save to complete
      await waitForAutoSave(page)

      // Should now show "Saved"
      await expect(notesPage.saveIndicator).toContainText('Saved')
    })

    test('should eventually save after rapid typing stops', async ({ page }) => {
      // Type rapidly
      await editorPage.typeInEditor('Rapid typing')

      // Wait for debounce + save
      await waitForAutoSave(page)

      const notes = await getLocalStorage(page, 'notes-app-notes')
      const content = notes[0].content

      expect(content).toContain('Rapid typing')
    })
  })

  test.describe('Edge Cases', () => {
    test('should handle empty localStorage on first visit', async ({ page }) => {
      // localStorage is already cleared in beforeEach
      await expect(notesPage.notesCount).toBeVisible()

      // Should create default note
      const count = await notesPage.getNoteCount()
      expect(count).toBe(1)
    })

    test('should handle corrupted localStorage gracefully', async ({ page }) => {
      // Set invalid JSON in localStorage
      await page.evaluate(() => {
        localStorage.setItem('notes-app-notes', 'invalid json')
      })

      await page.reload()

      // Should fall back to default state
      await expect(notesPage.notesCount).toBeVisible()
    })

    test('should maintain state when switching between notes', async ({ page }) => {
      // Create two notes with different content
      await notesPage.setNoteTitle('Note 1')
      await editorPage.typeInEditor('Content 1')
      await waitForAutoSave(page)

      await notesPage.createNote()
      await notesPage.setNoteTitle('Note 2')
      await editorPage.typeInEditor('Content 2')
      await waitForAutoSave(page)

      // Switch back to Note 1
      await notesPage.selectNoteByTitle('Note 1')
      await expect(notesPage.noteTitle).toHaveValue('Note 1')

      const content = await editorPage.getEditorText()
      expect(content).toContain('Content 1')
      expect(content).not.toContain('Content 2')
    })

    test('should handle updated timestamp correctly', async ({ page }) => {
      await notesPage.setNoteTitle('Timestamp Test')
      await waitForAutoSave(page)

      const notesBefore = await getLocalStorage(page, 'notes-app-notes')
      const updatedBefore = notesBefore[0].updatedAt

      // Wait a bit and then update
      await page.waitForTimeout(1000)

      await editorPage.typeInEditor('New content')
      await waitForAutoSave(page)

      const notesAfter = await getLocalStorage(page, 'notes-app-notes')
      const updatedAfter = notesAfter[0].updatedAt

      expect(new Date(updatedAfter).getTime()).toBeGreaterThan(new Date(updatedBefore).getTime())
    })
  })

  test.describe('Data Recovery', () => {
    test('should recover state after browser refresh in middle of editing', async ({ page }) => {
      await notesPage.setNoteTitle('Recovery Test')
      await editorPage.typeInEditor('Some content')
      await waitForAutoSave(page)

      // Start typing more without waiting for save
      await editorPage.page.keyboard.type(' more text')

      // Immediately refresh
      await page.reload()

      // Should at least have the saved content
      const content = await editorPage.getEditorText()
      expect(content).toContain('Some content')
    })

    test('should maintain data consistency across multiple reloads', async ({ page }) => {
      await notesPage.setNoteTitle('Consistency Test')
      await editorPage.typeInEditor('Test content')
      await waitForAutoSave(page)

      // Reload multiple times
      for (let i = 0; i < 3; i++) {
        await page.reload()
        await expect(notesPage.noteTitle).toHaveValue('Consistency Test')
      }

      const content = await editorPage.getEditorText()
      expect(content).toContain('Test content')
    })
  })
})
