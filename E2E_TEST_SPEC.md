# E2E Test Specification - Tiptap Notes App

This document outlines the comprehensive end-to-end test coverage for the Tiptap Notes application.

## Test Coverage Overview

Since we're relying solely on E2E tests (no unit or integration tests), this specification ensures comprehensive coverage of all user-facing functionality, edge cases, and critical user flows.

---

## 1. Application Initialization & Setup

### 1.1 Initial Load
- **TEST**: App loads successfully on first visit
- **TEST**: Default note is created when no notes exist
- **TEST**: Default tokens (date, time, username) are initialized
- **TEST**: Three-panel layout renders correctly (notes sidebar, editor, tokens panel)

### 1.2 LocalStorage Persistence
- **TEST**: Notes persist across page reloads
- **TEST**: Tokens persist across page reloads
- **TEST**: Current note selection persists across page reloads
- **TEST**: Data loads correctly from localStorage on initialization

---

## 2. Notes Management

### 2.1 Create Notes
- **TEST**: Click "New" button creates a new note
- **TEST**: New note has default title "Untitled Note"
- **TEST**: New note is automatically selected/opened in editor
- **TEST**: New note appears at the top of the notes list
- **TEST**: Notes count increments correctly in header

### 2.2 View/Select Notes
- **TEST**: Click on note in list opens it in editor
- **TEST**: Selected note shows active state styling
- **TEST**: Note title displays in editor header
- **TEST**: Note content loads in editor
- **TEST**: Created and updated timestamps display correctly
- **TEST**: When no note is selected, empty state displays

### 2.3 Update Notes
- **TEST**: Editing note title updates after debounce (500ms)
- **TEST**: Title changes are persisted to localStorage
- **TEST**: Editing note content updates after debounce
- **TEST**: Content changes are persisted to localStorage
- **TEST**: Updated timestamp changes when note is edited
- **TEST**: Save indicator shows "Saving..." during save
- **TEST**: Save indicator shows "✓ Saved" after save completes
- **TEST**: Empty title defaults to "Untitled Note"

### 2.4 Delete Notes
- **TEST**: Delete button in note list shows confirmation dialog
- **TEST**: Confirming deletion removes note from list
- **TEST**: Confirming deletion persists to localStorage
- **TEST**: Canceling deletion keeps note intact
- **TEST**: Deleting current note selects next available note
- **TEST**: Deleting only note shows empty state
- **TEST**: Delete button in editor header works correctly
- **TEST**: Notes count decrements after deletion

### 2.5 Notes List Display
- **TEST**: Notes are sorted by most recently updated first
- **TEST**: Note preview shows first 60 characters of content
- **TEST**: HTML tags are stripped from preview
- **TEST**: Empty notes show "No content" preview
- **TEST**: Date formatting shows "Today" times correctly
- **TEST**: Date formatting shows "Yesterday" correctly
- **TEST**: Date formatting shows "X days ago" correctly
- **TEST**: Date formatting shows date for older notes

### 2.6 Empty States
- **TEST**: Empty state displays when no notes exist
- **TEST**: Empty state message is clear and helpful
- **TEST**: Empty editor state displays when no note selected

---

## 3. Rich Text Editor - Text Formatting

### 3.1 Basic Formatting
- **TEST**: Bold button toggles bold formatting
- **TEST**: Bold button shows active state when cursor in bold text
- **TEST**: Italic button toggles italic formatting
- **TEST**: Italic button shows active state when cursor in italic text
- **TEST**: Strike-through button toggles strike formatting
- **TEST**: Strike-through button shows active state when cursor in striked text
- **TEST**: Inline code button toggles code formatting
- **TEST**: Inline code button shows active state when cursor in code text

### 3.2 Headings
- **TEST**: H1 button creates/toggles heading level 1
- **TEST**: H1 button shows active state when cursor in H1
- **TEST**: H2 button creates/toggles heading level 2
- **TEST**: H2 button shows active state when cursor in H2
- **TEST**: H3 button creates/toggles heading level 3
- **TEST**: H3 button shows active state when cursor in H3
- **TEST**: Heading levels are visually distinct

### 3.3 Lists
- **TEST**: Bullet list button creates unordered list
- **TEST**: Bullet list button shows active state
- **TEST**: Ordered list button creates numbered list
- **TEST**: Ordered list button shows active state
- **TEST**: Pressing Enter in list creates new list item
- **TEST**: Lists can be nested (if supported by StarterKit)

### 3.4 Blocks
- **TEST**: Code block button creates code block
- **TEST**: Code block button shows active state
- **TEST**: Code block has distinct styling
- **TEST**: Blockquote button creates quote block
- **TEST**: Blockquote button shows active state
- **TEST**: Horizontal rule button inserts HR element
- **TEST**: HR displays correctly with proper styling

### 3.5 Highlighting
- **TEST**: Highlight button toggles text highlighting
- **TEST**: Highlight uses correct color (#ffd700)
- **TEST**: Highlight button shows active state

### 3.6 Undo/Redo
- **TEST**: Undo button reverts last change
- **TEST**: Undo button is disabled when nothing to undo
- **TEST**: Redo button reapplies undone change
- **TEST**: Redo button is disabled when nothing to redo
- **TEST**: Undo/Redo works across multiple operations

### 3.7 Placeholder
- **TEST**: Placeholder text displays in empty editor
- **TEST**: Placeholder disappears when typing
- **TEST**: Placeholder shows "Start writing..."

---

## 4. Token System

### 4.1 Default Tokens
- **TEST**: Date token exists with current date
- **TEST**: Time token exists with current time
- **TEST**: Username token exists with default "User"
- **TEST**: Default tokens cannot be deleted
- **TEST**: Default tokens show refresh button instead of delete
- **TEST**: Refresh button updates date/time values

### 4.2 Create Custom Tokens
- **TEST**: Click "+" button shows add token form
- **TEST**: Add form has three inputs (ID, Label, Value)
- **TEST**: Clicking "+" again hides the form
- **TEST**: Entering valid data and clicking "Add Token" creates token
- **TEST**: New token appears in tokens list
- **TEST**: Pressing Enter in inputs submits the form
- **TEST**: Creating token with duplicate ID shows error
- **TEST**: Form clears after successful token creation
- **TEST**: Empty fields prevent token creation

### 4.3 Token Display
- **TEST**: Token card shows label, syntax, and value
- **TEST**: Token syntax displays as {{ tokenId }}
- **TEST**: Token has edit hint "Click to edit"
- **TEST**: Custom tokens show delete button
- **TEST**: Default tokens show refresh button

### 4.4 Edit Tokens
- **TEST**: Clicking token value shows edit input
- **TEST**: Edit input is focused automatically
- **TEST**: Pressing Enter saves the new value
- **TEST**: Pressing Escape cancels editing
- **TEST**: Clicking save button (✓) saves value
- **TEST**: Clicking cancel button (✕) cancels editing
- **TEST**: Empty value prevents saving
- **TEST**: Edited value persists to localStorage

### 4.5 Delete Tokens
- **TEST**: Clicking delete button shows confirmation
- **TEST**: Confirming deletion removes token
- **TEST**: Canceling deletion keeps token
- **TEST**: Deletion persists to localStorage
- **TEST**: Cannot delete default tokens (date, time, username)

### 4.6 Empty State
- **TEST**: Empty state displays when no tokens exist
- **TEST**: Empty state shows helpful instructions
- **TEST**: Empty state shows example syntax

---

## 5. Token Integration with Editor

### 5.1 Token Insertion - Auto-complete
- **TEST**: Typing {{ tokenId }} converts to token node
- **TEST**: Token auto-complete only triggers when pattern completes
- **TEST**: Token node displays with correct styling
- **TEST**: Token node shows tokenId in {{ }} format
- **TEST**: Space is added after inserted token for UX

### 5.2 Token Display in Editor
- **TEST**: Token renders as inline element
- **TEST**: Token has distinctive visual styling (blue background)
- **TEST**: Hovering over token shows tooltip with value
- **TEST**: Tooltip displays actual token value
- **TEST**: Tooltip positioning is correct
- **TEST**: Token is non-editable (atomic node)

### 5.3 Token in Content
- **TEST**: Token persists in saved note content
- **TEST**: Token loads correctly when note is reopened
- **TEST**: Multiple tokens can exist in same note
- **TEST**: Tokens work in combination with other formatting

### 5.4 Copy/Paste Token Behavior
- **TEST**: Copying text with tokens preserves token syntax
- **TEST**: Copied tokens are substituted with actual values in clipboard
- **TEST**: Copy includes {{ tokenId }} pattern in text representation
- **TEST**: Paste behavior works correctly with token content
- **TEST**: Multiline content with tokens copies correctly

---

## 6. Data Persistence & State Management

### 6.1 LocalStorage Operations
- **TEST**: Creating note saves to localStorage immediately
- **TEST**: Updating note saves after debounce period
- **TEST**: Deleting note removes from localStorage
- **TEST**: Creating token saves to localStorage
- **TEST**: Updating token saves to localStorage
- **TEST**: Deleting token removes from localStorage
- **TEST**: Current note selection saves to localStorage

### 6.2 State Synchronization
- **TEST**: Multiple tabs sync correctly (if implemented)
- **TEST**: Page refresh maintains application state
- **TEST**: Browser back/forward doesn't break state

### 6.3 Data Integrity
- **TEST**: Dates serialize and deserialize correctly
- **TEST**: HTML content in notes preserves formatting
- **TEST**: Special characters in tokens are handled correctly
- **TEST**: Very long note content is handled correctly
- **TEST**: Very long token values are handled correctly

---

## 7. UI/UX & Interactions

### 7.1 Layout & Responsiveness
- **TEST**: Three-column layout displays on desktop
- **TEST**: Layout is responsive (if media queries matter for e2e)
- **TEST**: All panels are scrollable independently
- **TEST**: Toolbar doesn't scroll with content

### 7.2 Visual Feedback
- **TEST**: Buttons show hover states
- **TEST**: Active note is highlighted in list
- **TEST**: Active toolbar buttons show highlighted state
- **TEST**: Disabled buttons appear disabled
- **TEST**: Loading state displays during editor initialization

### 7.3 Focus Management
- **TEST**: Creating new note focuses title input (if implemented)
- **TEST**: Toolbar buttons return focus to editor
- **TEST**: Opening edit mode focuses input field

---

## 8. Edge Cases & Error Handling

### 8.1 Input Validation
- **TEST**: Empty note title defaults to "Untitled Note"
- **TEST**: Very long note titles are handled
- **TEST**: Special characters in note titles work correctly
- **TEST**: Empty token ID/label/value prevents creation
- **TEST**: Duplicate token IDs are rejected with clear message

### 8.2 Data Limits
- **TEST**: Creating many notes (50+) works correctly
- **TEST**: Creating many tokens (20+) works correctly
- **TEST**: Very long note content (10,000+ chars) works
- **TEST**: Notes list scrolls correctly with many notes
- **TEST**: Tokens panel scrolls correctly with many tokens

### 8.3 Browser Compatibility
- **TEST**: App works in Chromium (primary test)
- **TEST**: LocalStorage quota exceeded is handled gracefully (if testable)

### 8.4 Confirmation Dialogs
- **TEST**: All delete actions require confirmation
- **TEST**: Confirmation can be canceled
- **TEST**: Confirmation messages are clear and specific

---

## 9. Critical User Flows (End-to-End)

### 9.1 Complete Note Creation Flow
- **TEST**: Create note → Edit title → Add formatted content → Add token → Save → Verify persistence

### 9.2 Complete Token Workflow
- **TEST**: Create token → Edit value → Use in note → Copy content → Verify substitution

### 9.3 Multi-Note Management
- **TEST**: Create multiple notes → Switch between them → Edit each → Delete one → Verify state

### 9.4 Data Recovery Flow
- **TEST**: Create notes and tokens → Refresh page → Verify all data intact → Continue editing

---

## 10. Performance & Reliability

### 10.1 Debouncing
- **TEST**: Rapid typing doesn't create excessive saves
- **TEST**: Auto-save respects 500ms debounce period
- **TEST**: Save indicator updates correctly during rapid edits

### 10.2 Loading States
- **TEST**: Editor shows loading state before initialization
- **TEST**: Editor becomes interactive after loading

---

## Test Organization Strategy

Tests will be organized into the following spec files:

1. **notes.spec.ts** - All notes CRUD operations and list functionality
2. **editor-formatting.spec.ts** - All rich text formatting features
3. **tokens.spec.ts** - Token CRUD and management
4. **token-integration.spec.ts** - Token insertion, display, and copy/paste in editor
5. **persistence.spec.ts** - LocalStorage and state management
6. **ui-ux.spec.ts** - Visual feedback, layout, and user experience
7. **edge-cases.spec.ts** - Error handling, limits, and edge cases
8. **critical-flows.spec.ts** - End-to-end user journeys

---

## Testing Best Practices Applied

- **Page Object Model**: Create reusable page objects for Notes, Editor, Tokens
- **Setup/Teardown**: Clear localStorage between tests for isolation
- **Accessibility**: Use semantic selectors (roles, labels, text)
- **Wait Strategies**: Proper waits for debounced actions and async operations
- **Assertions**: Clear, specific assertions with good error messages
- **Test Data**: Use consistent, meaningful test data
- **Independence**: Each test should be runnable independently

---

## Success Criteria

- All tests pass consistently
- Test coverage includes all user-facing features
- Tests are maintainable and well-organized
- Tests run in reasonable time (< 5 minutes total)
- Clear test names that describe what is being tested
- No flaky tests
