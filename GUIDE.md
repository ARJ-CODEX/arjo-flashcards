# ARJO Flashcards — Guide

Offline spaced-repetition flashcards for Linux.

## Study

1. Add cards in the **Cards** tab (choose or create a deck).
2. In **Study**, pick a deck (or all decks) and press **Start session**.
   Only cards that are due are queued, most overdue first.
3. Reveal the answer, then grade: **Again** (relearn, due again today),
   **Hard**, **Good**, or **Easy**. Scheduling uses the SM-2 algorithm:
   ease factor adjusts per grade, intervals grow 1 day, 6 days, then
   interval x ease. Ease never drops below 1.3.

## Manage

- Search, edit, or delete cards; delete a whole deck after confirmation.
- **Import TSV**: one card per line, `front<TAB>back` with an optional
  third column for the deck name. **Import/Export JSON** moves everything.
- Stats show total, due today, new, and mature (interval >= 21 days) cards.
- Data autosaves locally on this device; export for backup.
