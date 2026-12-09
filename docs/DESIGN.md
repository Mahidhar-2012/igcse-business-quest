# Design direction: the revision notebook

**Who it is for:** IGCSE students, aged 14 to 16, revising for Cambridge exams, mostly on a phone.
**Its main job:** get a student to start today's revision in one tap, and let them see their progress.

## Where the look comes from

The things on a student's desk at exam time: exercise books with a name label on the cover, ruled and graph paper,
highlighter pens, sticky notes, a ticked revision checklist, and a teacher's red pen.

## Colour

| Name | Light | Dark ("blackboard") | Used for |
|---|---|---|---|
| Paper | `#F5F8FF` cool ruled white | `#13231F` board green-black | page background |
| Ruling | `#D3DEF2` pale blue lines | `#2A453D` chalk-dust lines | grid, borders |
| Ink | `#1D2B53` ballpoint navy | `#EEF5EE` chalk | text |
| Pen blue | `#2445D6` | `#8DA2FF` | brand, main buttons, progress |
| Highlighters | yellow `#FFE45C`, pink `#FF7AC6`, green `#6CF0A0`, blue `#6FD3FF` | same, glowing | marking what matters |
| Red pen | `#E5383B` | `#FF6B6E` | wrong answers, corrections |

Each subject keeps its own colour as its exercise-book cover.

## Type

- **Atkinson Hyperlegible Next** for everything you read: designed by the Braille Institute so letters like I, l and 1 never get confused. Headings use its heavy weights.
- **Caveat** (handwriting) only for the "written in the margin" moments: today's date and the sticky notes.

## Layout

```
 Logo  IGCSE Quest                          account  theme
 ┌─ Today's page (ruled paper, red margin) ─────┐  ┌sticky┐
 │  Wed 9 Dec            (handwritten)          │  │ 4 day│
 │  ▓▓Today's revision▓▓  (yellow highlighter)  │  │streak│
 │  ☐ Continue Physics               2 / 26     │  └──────┘
 │  ☑ Mistake bank is clear (inked tick)        │  ┌──────┐
 │  ...                                         │  │120 XP│
 └──────────────────────────────────────────────┘  └──────┘
 Your exercise books
 [cover + name label] [cover + label] [cover + label]
 Open book: Physics 0625 · Start / Notes / Textbook
```

Left aligned throughout, like writing on a page. On a phone the sticky notes sit in a row above today's page.

## Principles

1. **One bold thing:** today's page. Its highlighter swipe draws in once when the app opens. Everything else stays quiet: flat paper, thin ink lines.
2. **Real objects, not identical cards:** a ruled page, sticky notes and exercise books each have their own shape and corners.
3. **Motion answers the student:** ticking a task, the XP badge after an answer, turning a textbook page. No fade-in on every card, no hover lift on everything.
4. **Plain words, sentence case:** buttons say what happens ("Start learning"). No ALL-CAPS labels, no arrows tacked onto button text.

## What changed after checking the plan against generic defaults

- The orange brand was close to the warm-clay accent that AI-made designs keep using. **Replaced with pen blue.**
- The first draft had gradient washes, floating blobs and every card fading up and lifting on hover. That is the SaaS-card default. **Removed:** colour now comes from highlighters and the exercise-book covers.
- ALL-CAPS tracked labels and "A · B · C" strings were everywhere. **Changed to sentence case** on the screens redesigned here.
