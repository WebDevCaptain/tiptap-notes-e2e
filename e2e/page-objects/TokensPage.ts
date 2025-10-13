import { Page, Locator } from '@playwright/test'

export class TokensPage {
  readonly page: Page

  // Tokens Panel
  readonly tokensHeader: Locator
  readonly addTokenButton: Locator
  readonly addForm: Locator
  readonly tokenIdInput: Locator
  readonly tokenLabelInput: Locator
  readonly tokenValueInput: Locator
  readonly saveTokenButton: Locator
  readonly tokensList: Locator
  readonly emptyTokensState: Locator

  constructor(page: Page) {
    this.page = page

    this.tokensHeader = page.locator('.tokens-header h3')
    this.addTokenButton = page.locator('.tokens-header .btn-add')
    this.addForm = page.locator('.add-form')
    this.tokenIdInput = page.locator('.add-form input').nth(0)
    this.tokenLabelInput = page.locator('.add-form input').nth(1)
    this.tokenValueInput = page.locator('.add-form input').nth(2)
    this.saveTokenButton = page.locator('.add-form .btn-save')
    this.tokensList = page.locator('.tokens-list')
    this.emptyTokensState = page.locator('.tokens-list .empty-state')
  }

  async openAddForm() {
    await this.addTokenButton.click()
  }

  async closeAddForm() {
    // Click the button again to close
    await this.addTokenButton.click()
  }

  async createToken(id: string, label: string, value: string) {
    await this.openAddForm()
    await this.tokenIdInput.fill(id)
    await this.tokenLabelInput.fill(label)
    await this.tokenValueInput.fill(value)
    await this.saveTokenButton.click()
  }

  async createTokenWithEnter(id: string, label: string, value: string) {
    await this.openAddForm()
    await this.tokenIdInput.fill(id)
    await this.tokenLabelInput.fill(label)
    await this.tokenValueInput.fill(value)
    await this.tokenValueInput.press('Enter')
  }

  async getTokenCard(tokenId: string) {
    return this.page.locator('.token-card').filter({
      has: this.page.locator('code', { hasText: `{{ ${tokenId} }}` }),
    })
  }

  async getTokenCards() {
    return this.page.locator('.token-card')
  }

  async getTokenCount(): Promise<number> {
    const cards = await this.getTokenCards()
    return cards.count()
  }

  async deleteToken(tokenId: string) {
    const card = await this.getTokenCard(tokenId)
    const deleteBtn = card.locator('.btn-delete')
    await deleteBtn.click()
  }

  async startEditingToken(tokenId: string) {
    const card = await this.getTokenCard(tokenId)
    const valueArea = card.locator('.token-value')
    await valueArea.click()
  }

  async saveTokenEdit() {
    const saveBtn = this.page.locator('.btn-save-edit')
    await saveBtn.click()
  }

  async cancelTokenEdit() {
    const cancelBtn = this.page.locator('.btn-cancel-edit')
    await cancelBtn.click()
  }

  async editTokenValue(tokenId: string, newValue: string) {
    await this.startEditingToken(tokenId)
    const editInput = this.page.locator('.edit-input')
    await editInput.fill(newValue)
    await this.saveTokenEdit()
  }

  async editTokenValueWithEnter(tokenId: string, newValue: string) {
    await this.startEditingToken(tokenId)
    const editInput = this.page.locator('.edit-input')
    await editInput.fill(newValue)
    await editInput.press('Enter')
  }

  async editTokenValueWithEscape(tokenId: string, newValue: string) {
    await this.startEditingToken(tokenId)
    const editInput = this.page.locator('.edit-input')
    await editInput.fill(newValue)
    await editInput.press('Escape')
  }

  async getTokenValue(tokenId: string): Promise<string | null> {
    const card = await this.getTokenCard(tokenId)
    return card.locator('.value-text').textContent()
  }

  async getTokenLabel(tokenId: string): Promise<string | null> {
    const card = await this.getTokenCard(tokenId)
    return card.locator('.token-label').textContent()
  }

  async refreshDynamicTokens() {
    const refreshBtn = this.page.locator('.btn-refresh').first()
    await refreshBtn.click()
  }

  async hasDeleteButton(tokenId: string): Promise<boolean> {
    const card = await this.getTokenCard(tokenId)
    const deleteBtn = card.locator('.btn-delete')
    return (await deleteBtn.count()) > 0
  }

  async hasRefreshButton(tokenId: string): Promise<boolean> {
    const card = await this.getTokenCard(tokenId)
    const refreshBtn = card.locator('.btn-refresh')
    return (await refreshBtn.count()) > 0
  }
}
