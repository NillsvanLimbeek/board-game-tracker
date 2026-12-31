# Duplicate names that differ only in the case of an accented letter

The names of **Games** and **Tags**, and of the **Expansions** of one Game, are unique ignoring case. The server only ignores case for the letters A to Z, so it accepts "éclipse" next to "Éclipse". The forms compare all letters, and refuse such a name when they know about the first one.

## Why this is out of scope

The duplicate only gets in when the form doesn't know about the first name, such as on a second device with an outdated **Library**. It's then easy to undo, by renaming or deleting the extra one.

The fix is large for that. The unique indexes use SQLite's `lower()`, which leaves accented letters as they are. Replacing it takes a stored lowercase name with its own index on three tables. A migration in SQL can't fill that in for names that already exist, because `lower()` is the only function SQLite has for it.

This is about upper and lower case. Whether "Eclipse" and "Éclipse" should count as the same name is a different question.

## Prior requests

- Issue #119: "Refuse duplicate names that differ only in the case of an accented letter"
