import { Page, Locator } from '@playwright/test'

export class EditorPage {
  readonly page: Page

  // Editor content
  readonly editor: Locator
  readonly editorContent: Locator

  // Toolbar - Text Formatting
  readonly boldButton: Locator
  readonly italicButton: Locator
  readonly strikeButton: Locator
  readonly codeButton: Locator

  // Toolbar - Headings
  readonly h1Button: Locator
  readonly h2Button: Locator
  readonly h3Button: Locator

  // Toolbar - Lists
  readonly bulletListButton: Locator
  readonly orderedListButton: Locator
  readonly codeBlockButton: Locator

  // Toolbar - Blocks
  readonly blockquoteButton: Locator
  readonly horizontalRuleButton: Locator

  // Toolbar - Highlight
  readonly highlightButton: Locator

  // Toolbar - Undo/Redo
  readonly undoButton: Locator
  readonly redoButton: Locator

  constructor(page: Page) {
    this.page = page

    this.editor = page.locator('.ProseMirror')
    this.editorContent = page.locator('.editor-content')

    // Text formatting buttons
    this.boldButton = page.locator('.toolbar button[title="Bold"]')
    this.italicButton = page.locator('.toolbar button[title="Italic"]')
    this.strikeButton = page.locator('.toolbar button[title="Strike"]')
    this.codeButton = page.locator('.toolbar button[title="Code"]')

    // Heading buttons
    this.h1Button = page.locator('.toolbar button[title="Heading 1"]')
    this.h2Button = page.locator('.toolbar button[title="Heading 2"]')
    this.h3Button = page.locator('.toolbar button[title="Heading 3"]')

    // List buttons
    this.bulletListButton = page.locator('.toolbar button[title="Bullet List"]')
    this.orderedListButton = page.locator('.toolbar button[title="Ordered List"]')
    this.codeBlockButton = page.locator('.toolbar button[title="Code Block"]')

    // Block buttons
    this.blockquoteButton = page.locator('.toolbar button[title="Quote"]')
    this.horizontalRuleButton = page.locator('.toolbar button[title="Horizontal Rule"]')

    // Highlight button
    this.highlightButton = page.locator('.toolbar button[title="Highlight"]')

    // Undo/Redo
    this.undoButton = page.locator('.toolbar button[title="Undo"]')
    this.redoButton = page.locator('.toolbar button[title="Redo"]')
  }

  async typeInEditor(text: string) {
    await this.clearEditor()
    await this.editor.click()
    await this.page.keyboard.type(text)
  }

  async appendToEditor(text: string) {
    await this.editor.click()
    await this.page.keyboard.type(text)
  }

  async clearEditor() {
    await this.editor.click()
    await this.page.keyboard.press('Control+A')
    await this.page.keyboard.press('Backspace')
    await this.page.waitForTimeout(50)
  }

  async getEditorHTML(): Promise<string | null> {
    return this.editor.innerHTML()
  }

  async getEditorText(): Promise<string | null> {
    return this.editor.textContent()
  }

  async selectAllText() {
    // Use keyboard to select - more reliable
    await this.editor.focus()
    await this.page.keyboard.press('Control+A')
  }

  async toggleBold() {
    // Use mousedown to keep selection, then click
    await this.boldButton.dispatchEvent('mousedown')
    await this.boldButton.click()
    await this.page.waitForTimeout(100)
  }

  async toggleItalic() {
    await this.italicButton.dispatchEvent('mousedown')
    await this.italicButton.click()
    await this.page.waitForTimeout(100)
  }

  async toggleStrike() {
    await this.strikeButton.dispatchEvent('mousedown')
    await this.strikeButton.click()
    await this.page.waitForTimeout(100)
  }

  async toggleCode() {
    await this.codeButton.dispatchEvent('mousedown')
    await this.codeButton.click()
    await this.page.waitForTimeout(100)
  }

  async toggleH1() {
    await this.h1Button.click()
    await this.page.waitForTimeout(50)
  }

  async toggleH2() {
    await this.h2Button.click()
    await this.page.waitForTimeout(50)
  }

  async toggleH3() {
    await this.h3Button.click()
    await this.page.waitForTimeout(50)
  }

  async toggleBulletList() {
    await this.bulletListButton.click()
    await this.page.waitForTimeout(50)
  }

  async toggleOrderedList() {
    await this.orderedListButton.click()
    await this.page.waitForTimeout(50)
  }

  async toggleCodeBlock() {
    await this.codeBlockButton.click()
    await this.page.waitForTimeout(50)
  }

  async toggleBlockquote() {
    await this.blockquoteButton.click()
    await this.page.waitForTimeout(50)
  }

  async insertHorizontalRule() {
    await this.horizontalRuleButton.click()
    await this.page.waitForTimeout(50)
  }

  async toggleHighlight() {
    await this.highlightButton.click()
    await this.page.waitForTimeout(50)
  }

  async undo() {
    await this.undoButton.click()
  }

  async redo() {
    await this.redoButton.click()
  }

  async isButtonActive(button: Locator): Promise<boolean> {
    const className = await button.getAttribute('class')
    return className?.includes('is-active') ?? false
  }

  async isButtonDisabled(button: Locator): Promise<boolean> {
    return (await button.isDisabled()) ?? false
  }

  async getTokenNodes() {
    return this.editor.locator('.token-node')
  }

  async hoverOverToken(tokenName: string) {
    const token = this.editor.locator(`.token-node[data-token-name="${tokenName}"]`)
    await token.hover()
  }
}
