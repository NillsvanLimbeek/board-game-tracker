---
name: review-components
description: Find Vue components that overlap or add too little, and propose how to consolidate them.
disable-model-invocation: true
---

Find what in `frontend/src/components/` is **redundant**: two pieces of template that render nearly the same thing, or a component that earns no place of its own. End with proposals the user can decide on; the code stays as it is until they pick.

Anything the user typed after the command (a component, a kind such as "buttons") narrows the findings. Still read everything, since the overlap may be in a component they didn't name.

## 1. Read

Read _Components_ in `CODING_STANDARDS.md`: its tests decide what earns a component. Run `pnpm components`, which writes who uses what to `COMPONENTS.md`. Use counts are context, not evidence: a component used once can be right, and one used five times can duplicate another.

Then read every component in full, and the templates in `frontend/src/pages/`. Names and use counts hide the overlap; it shows in the markup and classes. Print the files in batches of about 20 kB, so no output is cut off.

Done when you have read every file listed in `COMPONENTS.md`.

## 2. Compare

Sort everything into families by what it renders: buttons, icon buttons, chips and pills, cards and rows, messages, sheets and confirmations, form fields, error lines, skeletons. Add families as the code calls for them. Within each, look for:

- **Twins:** components whose markup differs only in colour, size, text or icon.
- **Thin wrappers:** components that fail the tests in _Components_.
- **Unextracted looks:** the same classes written out in two or more places. No component list shows these, so search for each family's typical classes.
- **Bypassed bases:** a hand-written `UButton`, `UInput` or similar where a base component already has that look.

Two components that share a base and differ in logic, such as the mutation they call, are the standard working as intended. Name them as checked and kept.

Done when every component is in a family and each family has been checked for all four.

## 3. Solve

Give each finding one solution, the smallest that removes the redundancy: inline it, replace it with an existing component, extend one with a small prop or slot, merge twins, or extract a base. Check Nuxt UI's own components and theming before proposing a new base.

Test each solution against the code:

- **Call sites:** open each one and confirm it can be written with the solution. A merge that needs a prop per caller is worse than the twins: keep them.
- **Look:** name every class that would change on screen, such as padding or radius. "None" is an answer.
- **Behaviour:** note the accessibility attributes, focus handling and specs that have to move along.
- **ADRs:** read any the component cites (`// ADR 0010`), and drop or flag a solution that goes against one.

Done when each finding has a solution that passed these checks, or is listed as kept with the reason.

## 4. Report

Read the open issues about components (`gh issue list --search "component"`), and mark findings they already cover with the number.

Open with the net effect: how many components there are now and how many would remain. Then the proposals, most redundancy removed for the least change first:

> **1. One button for full-width actions**: merge `BaseDangerButton` into `BaseActionButton` with a `color` prop.
> **Why:** same size, padding and radius; only the colours differ.
> **Changes:** `BaseActionsSheet`, `LeaveConfirmation`
> **On screen:** none
> **Effort:** small · in #65

Close with **Kept** (one line each for the lookalikes you checked and left alone) and **To decide** (choices of taste, such as evening out two paddings, each with your recommendation).

Then ask which proposals to take, and whether to put them in an issue (`docs/agents/issue-tracker.md`; extend one that already covers the topic) or build them now.
