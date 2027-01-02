# Board game companion

A personal app for looking up board game rules at the table: official rulebooks, hand-written condensed rules and house rules side by side.

## Library

**Library**:
All the **Games** of one **User**, private to them.
_Avoid_: Shelf, collection

**User**:
Someone who signed up. A **User** has exactly one **Library**.
_Avoid_: Player, member, owner

**Game**:
A board game in the **Library**. Print-and-play games are ordinary **Games**, at most carrying a **Tag** that says so.
_Avoid_: Title, box, print-and-play game

**Cover**:
An optional photo of a **Game**'s box, at most one per **Game**.
_Avoid_: Cover photo, box art, image, thumbnail

**Tag**:
A label chosen by hand and attached to any number of **Games**, used to filter the **Library** (e.g. "Print & play", "Co-op", "Campaign"). A **Tag** carries no meaning for the app: a "Campaign" **Tag** implies no tracking.
_Avoid_: Category, label, type

**Difficulty**:
A **Game**'s BoardGameGeek weight (1–5), looked up and entered by hand. Optional: a **Game** can be added before it is looked up. Not a personal rating.
_Avoid_: Weight, complexity

**Player count**:
How many players a **Game** is for, as a minimum and a maximum: either both or neither. **Expansions** don't change it.
_Avoid_: Number of players, group size

**Expansion**:
Optional content belonging to exactly one **Game**. Only owned expansions are entered. A standalone box that combines with another **Game** is modelled either as its own **Game** or as an **Expansion**, never both.
_Avoid_: Add-on, DLC, module

**Active expansions**:
The saved selection of a **Game**'s **Expansions** currently played with. It filters what is shown until it is changed.
_Avoid_: In play, enabled expansions

## Rules

**Rulebook**:
An official rules PDF, belonging to a **Game** or to one of its **Expansions**. A **Game** can have several.
_Avoid_: Rule document, manual, official rules

**Condensed rules**:
The single hand-written summary of a **Game**'s rules, made up of **Sections** in an order chosen by hand. A **Section** never contains other **Sections**.
_Avoid_: Rule document, cheat sheet, summary, quick rules

**Section**:
A heading with its text inside the **Condensed rules**, optionally tagged with one **Expansion** so it is hidden when that **Expansion** is not among the **Active expansions**. A tagged **Section** adds to the others and never replaces one.
_Avoid_: Rule section, chapter, paragraph

**House rule**:
A table-specific change to a **Game**'s rules, switched on or off, optionally anchored to a **Section** and optionally tagged with one **Expansion**. It only applies while it is switched on, its **Expansion** is active and its **Section** isn't hidden. Always shown visually distinct from the **Condensed rules** and **Rulebooks**.
_Avoid_: Variant, custom rule, override

**Whole game**:
What a **House rule** without a **Section** is about. It can still be tagged with an **Expansion**, so it isn't the same as the base game, which is everything that belongs to no **Expansion**.
_Avoid_: Base game, general, unanchored

## Plugins

**Game plugin**:
A small, self-contained tool made for exactly one **Game**, which can have several (e.g. a score calculator for Harmonies, character sheets for Too Many Bones, campaign progress for Gloomhaven). Each defines its own concepts and may keep its own data, but never changes the **Library** or the rules. All tracking happens in **Game plugins**: a **Game** without one has no tracking at all. A tool that isn't about one **Game**, such as dice, is not a **Game plugin**.
_Avoid_: Tracker, module, extension, generic tracking
