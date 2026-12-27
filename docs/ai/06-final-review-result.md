# Final review — Foolscap

**All assessment requirements are implemented.** I found two remaining data-loss risks worth fixing before deployment.

This was a read-only review of the source code, tests, documentation and six screenshots. I did not read `.env`, modify files, or execute tests or builds. PASS indicates implementation verified through code inspection.

## 1. Requirements checklist

| Requirement | Result | Evidence |
|---|---|---|
| Create documents | PASS | `src/components/dashboard/new-document-actions.tsx:35`, `src/lib/documents.ts` |
| Rename documents | PASS | `src/components/editor/document-title.tsx:23–44` |
| Edit documents | PASS | `src/components/editor/document-editor.tsx:28–37` |
| Save documents | PASS | `src/hooks/use-autosave.ts:20–54` |
| Reopen documents | PASS | `src/lib/documents.ts` — `getDocument()` |
| Bold, italic and underline | PASS | `src/components/editor/editor-toolbar.tsx:70–72` |
| Headings | PASS | `src/components/editor/editor-toolbar.tsx:58–68` |
| Bulleted and numbered lists | PASS | `src/components/editor/editor-toolbar.tsx:75–76` |
| File upload and conversion | PASS | `src/lib/import-file.ts:60–77` |
| Supported types stated in UI | PASS | `src/components/dashboard/new-document-actions.tsx:41`, `src/lib/import-rules.ts:1` |
| Supported types stated in README | PASS | `README.md:56–61` |
| Document ownership | PASS | `src/lib/documents.ts` — `createDocument()`, `requireOwner()` |
| Grant and revoke access | PASS | `src/components/editor/share-dialog.tsx:51,137–144`, `src/lib/documents.ts` |
| Owned and shared visibly distinct | PASS | `src/components/dashboard/dashboard.tsx:33–38`, screenshots 1 and 5 |
| Read-only permissions | PASS | `src/components/editor/document-editor.tsx:25–31,62–70`, `tests/documents.test.ts:51` |
| Persistence with formatting | PASS | `src/lib/content.ts:45–50`, `tests/documents.test.ts:84–99` |
| Validation | PASS | `src/schemas/document.ts`, `src/lib/content.ts:34–50` |
| Error handling | PASS | `src/lib/api.ts:17–32`, `src/services/api-client.ts:28–37`, `src/hooks/use-autosave.ts:27–39` |
| Meaningful automated tests | PASS | `tests/documents.test.ts:27–108` |
| Setup instructions | PASS | `README.md` — Run it locally |
| Architecture note | PASS | `ARCHITECTURE.md` |

## 2. Problems worth addressing today

### 1. MUST FIX — A second rename can silently disappear

**File:** `src/components/editor/document-title.tsx:23–41`

**Trigger:** Rename a document, click outside the title, then immediately edit the title again while the first request is pending. Click Back.

The second flush reuses the first request. When that request finishes, `reset()` replaces the newer title with the first saved value.

**Smallest fix:** Before resetting, compare the current input with the submitted value. Preserve newer input and continue saving until the latest title is confirmed. Navigation must await that entire operation.

### 2. MUST FIX — Recovery copy still permits formatting changes

**Files:** `src/components/editor/save-problem.tsx:16–21`, `src/components/editor/document-editor.tsx:67–69`, `src/components/editor/editor-toolbar.tsx:46–77`

**Trigger:** Produce a save conflict, select **Save mine as a new document**, then immediately press Undo or apply formatting while the request is pending.

`setEditable(false)` prevents ordinary typing, but the toolbar remains active and can execute editor commands after the copy payload has already been captured. Those changes will be missing from the new document.

**Smallest fix:** Disable the entire formatting toolbar and title input while the recovery mutation is pending. Restore them on failure.

### 3. OPTIONAL — Oversized documents offer a recovery action guaranteed to fail

**Files:** `src/hooks/use-autosave.ts:30–31`, `src/components/editor/save-problem.tsx:14–30`, `src/lib/content.ts:45–49`

**Trigger:** Paste enough content to exceed the 3 MB document limit, then select **Save mine as a new document**.

The copy goes through the same size validation and fails again.

**Smallest fix:** Distinguish oversized saves from other blocked saves. Hide the copy action for a 413 response and explicitly tell the user to remove content or undo the paste.

### 4. OPTIONAL — Switching back after an account mismatch does not resume autosave

**Files:** `src/hooks/use-autosave.ts:32–34,47–59`, `src/lib/api.ts:39–44`

**Trigger:** Open a document as Maya, switch to Omar in another tab, edit Maya's document, then switch the other tab back to Maya.

The server correctly rejects the mismatched request, but `stopped.current` remains true. Further edits cannot resume saving to the original document, despite the error message suggesting that switching back will work.

**Smallest fix:** Provide a retry action for account-mismatch errors that clears the stopped flag and retries the pending content through the existing server checks.

### 5. OPTIONAL — Required formatting controls are undiscoverable on mobile

**File:** `src/components/editor/editor-toolbar.tsx:54–77`

**Trigger:** Open the editor at the phone width shown in screenshot 4. The numbered and bulleted list controls are outside the visible toolbar.

Horizontal scrolling works, but the implementation explicitly hides the scrollbar on supporting browsers.

**Smallest fix:** Remove `[scrollbar-width:none]` or allow the toolbar to wrap on narrow screens.

### 6. OPTIONAL — README still contains a deployment placeholder

**File:** `README.md:5`

**Trigger:** Open the repository and follow the live app reference.

**Smallest fix:** Replace `LIVE_URL_HERE` with the production URL immediately after deployment, before submitting.

## 3. Verification of the eight earlier findings

| Earlier finding | Verdict | Evidence |
|---|---|---|
| Account mismatch header | **FIXED** | `api-client.ts:17–20` attaches the expected user ID. `api.ts:39–45` rejects mismatches. Recovery remains limited as described above. |
| Read-only during recovery copy | **PARTIAL** | `save-problem.tsx:17–20` disables typing and restores it on failure. Formatting commands remain available. |
| Rename awaited before leaving | **PARTIAL** | `document-editor.tsx:39–46,59` awaits both saves for Back and account switching. Overlapping renames can still lose the latest value. |
| Recovery after an oversized save | **FIXED** | `use-autosave.ts:30–34,56–63` leaves autosave enabled after a 413, allowing a subsequent smaller edit to save. |
| Unpacked size limit for Word files | **FIXED** | `import-file.ts:21–38` counts decompressed bytes and rejects files exceeding 10 MB before conversion. |
| Table cell paragraphs | **FIXED** | `html-to-content.ts:59–64,87–92` preserves paragraph boundaries using hard breaks. |
| Byte-based size limit | **FIXED** | `content.ts:9,47` and `api.ts:52` measure UTF-8 bytes. Uploads use `byteLength` as well. |
| Scrollable dialog | **FIXED** | `src/components/ui/dialog.tsx:64` applies a viewport-relative maximum height and vertical scrolling. |

**Six fixed, two partially fixed.**

## 4. Deployment decision

The assessment scope is covered, and the existing tests address meaningful persistence, permissions and concurrency scenarios. I would fix the two remaining data-loss risks, replace the deployment placeholder when the URL is available, and run the existing verification suite before submission. The optional functionality improvements can wait.

**NOT READY**