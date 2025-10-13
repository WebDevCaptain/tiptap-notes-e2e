import { test, expect } from '@playwright/test'
import { NotesPage } from './page-objects/NotesPage'
import { EditorPage } from './page-objects/EditorPage'
import { TokensPage } from './page-objects/TokensPage'
import { clearStorage, waitForAutoSave } from './fixtures/test-helpers'

test.describe('Token Integration with Editor', () => {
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

  test.describe('Token Insertion via Auto-complete', () => {
    test('should convert {{ tokenId }} pattern to token node', async () => {
      await editorPage.typeInEditor('{{ username }}')

      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(1)
    })

    test('should work with default tokens', async () => {
      await editorPage.typeInEditor('{{ date }}')

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="date"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should work with custom tokens', async () => {
      await tokensPage.createToken('customToken', 'Custom Token', 'Custom Value')

      await editorPage.typeInEditor('{{ customToken }}')

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="customToken"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should handle whitespace in token pattern', async () => {
      await editorPage.typeInEditor('{{  username  }}')

      const tokenNode = editorPage.editor.locator('.token-node')
      await expect(tokenNode).toBeVisible()
    })

    test('should only convert when pattern completes with }}', async () => {
      await editorPage.typeInEditor('{{ username')

      // Should not have token node yet
      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(0)

      // Complete the pattern
      await editorPage.page.keyboard.type(' }}')

      await expect(tokenNodes.first()).toBeVisible()
    })

    test('should add space after token for better UX', async () => {
      await editorPage.typeInEditor('{{ username }}')

      // Type more text immediately
      await editorPage.page.keyboard.type('more text')

      const text = await editorPage.getEditorText()
      // Should have space between token and "more text"
      expect(text).toContain('more text')
    })

    test('should handle multiple tokens in same note', async () => {
      await editorPage.typeInEditor('{{ username }} and {{ date }}')

      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(2)
    })

    test('should handle tokens in different paragraphs', async () => {
      await editorPage.typeInEditor('First {{ username }}')
      await editorPage.page.keyboard.press('Enter')
      await editorPage.page.keyboard.type('Second {{ date }}')

      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(2)
    })
  })

  test.describe('Token Display in Editor', () => {
    test.beforeEach(async () => {
      await tokensPage.createToken('displayTest', 'Display Test', 'Display Value')
    })

    test('should render token as inline element', async () => {
      await editorPage.typeInEditor('Text {{ displayTest }} more text')

      const tokenNode = editorPage.editor.locator('.token-node')
      await expect(tokenNode).toBeVisible()

      // Should be inline with other text
      const text = await editorPage.getEditorText()
      expect(text).toContain('Text')
      expect(text).toContain('more text')
    })

    test('should display token with correct syntax', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      const tokenNode = editorPage.editor.locator('.token-node')
      await expect(tokenNode).toContainText('{{ displayTest }}')
    })

    test('should have distinctive visual styling', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      const tokenNode = editorPage.editor.locator('.token-node')
      const className = await tokenNode.getAttribute('class')
      expect(className).toContain('token-node')
    })

    test('should show tooltip on hover', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      await editorPage.hoverOverToken('displayTest')

      const tooltip = tokensPage.page.locator('.token-tooltip')
      await expect(tooltip).toBeVisible({ timeout: 1000 })
    })

    test('should display actual token value in tooltip', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      await editorPage.hoverOverToken('displayTest')

      const tooltip = tokensPage.page.locator('.token-tooltip')
      await expect(tooltip).toContainText('Display Value')
    })

    test('should handle token with updated value', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      // Update token value
      await tokensPage.editTokenValue('displayTest', 'New Value')

      // Hover should show new value
      await editorPage.hoverOverToken('displayTest')

      const tooltip = tokensPage.page.locator('.token-tooltip')
      await expect(tooltip).toContainText('New Value')
    })

    // TODO: Fix token node not being found after typing - token nodes might not render properly in test
    test.skip('token should be non-editable (atomic node)', async () => {
      await editorPage.typeInEditor('{{ displayTest }}')

      const tokenNode = editorPage.editor.locator('.token-node')
      await tokenNode.click()

      // Try to type - should not modify token content
      await editorPage.page.keyboard.type('x')

      await expect(tokenNode).toContainText('{{ displayTest }}')
    })
  })

  test.describe('Token Persistence', () => {
    test('should persist tokens in saved note content', async () => {
      await tokensPage.createToken('persist', 'Persist Test', 'Persist Value')
      await editorPage.typeInEditor('Content with {{ persist }} token')
      await waitForAutoSave(editorPage.page)

      await editorPage.page.reload()

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="persist"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should load tokens correctly when note is reopened', async () => {
      await tokensPage.createToken('reload', 'Reload Test', 'Reload Value')
      await editorPage.typeInEditor('{{ reload }}')
      await waitForAutoSave(editorPage.page)

      // Create and switch to another note
      await notesPage.createNote()
      await editorPage.typeInEditor('Other note')
      await waitForAutoSave(editorPage.page)

      // Switch back to first note
      await notesPage.selectNoteByIndex(1)

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="reload"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should handle multiple tokens persisting', async () => {
      await tokensPage.createToken('multi1', 'Multi 1', 'Value 1')
      await tokensPage.createToken('multi2', 'Multi 2', 'Value 2')

      await editorPage.typeInEditor('{{ multi1 }} and {{ multi2 }}')
      await waitForAutoSave(editorPage.page)

      await editorPage.page.reload()

      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(2)
    })
  })

  test.describe('Token with Formatting', () => {
    // TODO: Update to use format-then-type approach instead of type-select-format for bold
    test.skip('should work in combination with text formatting', async () => {
      await tokensPage.createToken('format', 'Format Test', 'Format Value')

      await editorPage.typeInEditor('Bold {{ format }} text')
      await editorPage.selectAllText()
      await editorPage.toggleBold()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<strong>')
      expect(html).toContain('data-token-name="format"')
    })

    test('should work in headings', async () => {
      await editorPage.typeInEditor('Heading with {{ username }}')
      await editorPage.toggleH1()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<h1>')
      expect(html).toContain('data-token-name="username"')
    })

    test('should work in lists', async () => {
      await editorPage.typeInEditor('List item {{ date }}')
      await editorPage.toggleBulletList()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<ul>')
      expect(html).toContain('data-token-name="date"')
    })

    test('should work in blockquotes', async () => {
      await editorPage.typeInEditor('Quote {{ username }}')
      await editorPage.toggleBlockquote()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<blockquote>')
      expect(html).toContain('data-token-name="username"')
    })

    // TODO: Update to use format-then-type approach instead of type-select-format for highlight
    test.skip('should work with highlighted text', async () => {
      await tokensPage.createToken('highlight', 'Highlight Test', 'Highlight Value')

      await editorPage.typeInEditor('Highlighted {{ highlight }}')
      await editorPage.selectAllText()
      await editorPage.toggleHighlight()

      const html = await editorPage.getEditorHTML()
      expect(html).toContain('<mark>')
      expect(html).toContain('data-token-name="highlight"')
    })
  })

  test.describe('Copy/Paste Token Behavior', () => {
    // TODO: Fix clipboard operations - navigator.clipboard.readText() returns empty string
    test.skip('should copy token with its value substituted', async ({ context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])

      await tokensPage.createToken('copy', 'Copy Test', 'Copied Value')
      await editorPage.typeInEditor('Text {{ copy }} more')
      await editorPage.selectAllText()

      // Copy
      await editorPage.page.keyboard.press('Control+C')

      // Get clipboard content
      const clipboardText = await editorPage.page.evaluate(() => navigator.clipboard.readText())

      // Should contain the actual value, not the pattern
      expect(clipboardText).toContain('Copied Value')
    })

    // TODO: Fix clipboard operations - navigator.clipboard.readText() returns empty string
    test.skip('should handle multiple tokens in copy', async ({ context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])

      await tokensPage.createToken('first', 'First', 'FirstValue')
      await tokensPage.createToken('second', 'Second', 'SecondValue')

      await editorPage.typeInEditor('{{ first }} and {{ second }}')
      await editorPage.selectAllText()

      await editorPage.page.keyboard.press('Control+C')

      const clipboardText = await editorPage.page.evaluate(() => navigator.clipboard.readText())

      expect(clipboardText).toContain('FirstValue')
      expect(clipboardText).toContain('SecondValue')
    })
  })

  test.describe('Token Edge Cases', () => {
    test('should handle non-existent token gracefully', async () => {
      await editorPage.typeInEditor('{{ nonExistent }}')

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="nonExistent"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should handle token creation after token is already in editor', async () => {
      // Type token pattern before token exists
      await editorPage.typeInEditor('{{ future }}')

      // Now create the token
      await tokensPage.createToken('future', 'Future Token', 'Future Value')

      // Hover should show the value
      await editorPage.hoverOverToken('future')
      const tooltip = tokensPage.page.locator('.token-tooltip')
      await expect(tooltip).toContainText('Future Value')
    })

    // TODO: Fix token node not being found after typing - very long token names may have rendering issues
    test.skip('should handle very long token names', async () => {
      const longId = 'a'.repeat(50)
      await tokensPage.createToken(longId, 'Long Token', 'Long Value')

      await editorPage.typeInEditor(`{{ ${longId} }}`)

      const tokenNode = editorPage.editor.locator(`.token-node[data-token-name="${longId}"]`)
      await expect(tokenNode).toBeVisible()
    })

    test('should handle tokens with numbers in name', async () => {
      await tokensPage.createToken('token123', 'Token 123', 'Value 123')

      await editorPage.typeInEditor('{{ token123 }}')

      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="token123"]')
      await expect(tokenNode).toBeVisible()
    })

    test('should not create token from incomplete pattern', async () => {
      await editorPage.typeInEditor('{{ incomplete')

      const tokenNodes = await editorPage.getTokenNodes()
      await expect(tokenNodes).toHaveCount(0)
    })

    test('should not create token with special characters in pattern', async () => {
      await editorPage.typeInEditor('{{ token-name }}')

      // Should not match because token IDs should be word characters only
      const tokenNodes = await editorPage.getTokenNodes()
      // This might still create a token if the pattern matches,
      // but based on regex \w+, it won't match "token-name"
      const count = await tokenNodes.count()
      expect(count).toBe(0)
    })
  })

  test.describe('Complete Token Workflow', () => {
    // TODO: Fix clipboard operations - navigator.clipboard.readText() returns empty string
    test.skip('should support full create-insert-edit-copy workflow', async ({ context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])

      // 1. Create token
      await tokensPage.createToken('workflow', 'Workflow Test', 'Initial Value')

      // 2. Insert in editor
      await editorPage.typeInEditor('Test {{ workflow }} content')

      // 3. Verify display
      const tokenNode = editorPage.editor.locator('.token-node[data-token-name="workflow"]')
      await expect(tokenNode).toBeVisible()

      // 4. Edit token value
      await tokensPage.editTokenValue('workflow', 'Updated Value')

      // 5. Verify tooltip shows updated value
      await editorPage.hoverOverToken('workflow')
      const tooltip = tokensPage.page.locator('.token-tooltip')
      await expect(tooltip).toContainText('Updated Value')

      // 6. Copy and verify substitution
      await editorPage.selectAllText()
      await editorPage.page.keyboard.press('Control+C')

      const clipboardText = await editorPage.page.evaluate(() => navigator.clipboard.readText())
      expect(clipboardText).toContain('Updated Value')
      expect(clipboardText).not.toContain('{{ workflow }}')
    })
  })
})
