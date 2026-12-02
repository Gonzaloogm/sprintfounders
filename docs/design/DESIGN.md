# Design system: Margin

The chosen visual direction for SprintFounders V1 (phase 4, 2026-12-02). The three directions that were
compared are kept in [direcciones.html](direcciones.html); this document is the one to build from.

## The idea

**Your idea is a manuscript; the AI reviews it with a pencil.** The founder's text is set like a typed
page. The analyst's critique sits next to it as red margin notes, and the founder's replies as blue ones.
The verdict reads like a reviewer's decision at the end of the page.

It fits the product because SprintFounders' value is the argument itself: every assumption is shown with
its critique beside it, never hidden behind a score.

### Principles

1. **The text is the interface.** Few boxes, no decorative cards. Structure comes from columns, rules and
   type, the way a printed page is organised.
2. **Colour means who is speaking.** Ink is the founder's idea, red is the critic, blue is the founder's
   reply. Colour is never decoration, and it is never the only signal (every note also has a label).
3. **One memorable thing: the margin.** Everything else stays quiet and disciplined.
4. **Honest by default.** Figures the founder did not provide carry an *Estimated* tag, always.

## Colour tokens

| Token | Hex | Use | Contrast on paper |
|---|---|---|---|
| `paper` | `#F2F3EF` | Page background (cool grey-white, not cream) | |
| `surface` | `#FFFFFF` | Form fields, the experiment box | |
| `ink` | `#1F2329` | Body text, primary button | 14.2:1 |
| `ink-soft` | `#3A3F46` | Ledes, secondary text | 9.5:1 |
| `graphite` | `#666B73` | Hints, captions, meta text | 4.8:1 |
| `rule` | `#DCDED8` | Hairline dividers between claims (decorative only) | |
| `control-border` | `#878B84` | Borders of inputs and toggles (WCAG 1.4.11 needs 3:1) | 3.1:1 |
| `critic` | `#B42318` | The analyst's and devil's advocate's notes | 5.9:1 |
| `founder` | `#2B4C9B` | The founder's replies, selected toggle | 7.2:1 |
| `verdict-go` | `#1D6B3F` | GO / SEGUIR | 5.8:1 |
| `verdict-pivot` | `#8A5A00` | PIVOT / PIVOTAR | 5.3:1 |
| `verdict-stop` | `#B42318` | STOP / PARAR (same red as the critic: the critic won) | 5.9:1 |

All text pairs pass WCAG AA (4.5:1); white on `ink` is 15.8:1 and white on `founder` 8.1:1.
Graphite and the control border were darkened from the mock-up values (`#6B7078` was 4.47:1, `#C6C9C2`
was 1.7:1) after measuring.

Dark mode is out of scope for V1.

## Typography

| Role | Typeface | Weights | Why |
|---|---|---|---|
| Reading: the idea, notes, verdict | **Source Serif 4** (variable, optical sizes) | 400, 400 italic, 600, 700 | A serif for the manuscript; italics carry the handwritten feel of margin notes |
| Interface: labels, buttons, tags | **Public Sans** | 400, 500, 600 | Neutral and very legible at small sizes, so controls never compete with the text |

Both are free on Google Fonts and loaded with `next/font` (self-hosted, no layout shift). Two families,
each with one role, never mixed inside a sentence.

### Scale (16 px base, ratio about 1.25)

| Token | Size | Line height | Use |
|---|---|---|---|
| `text-xs` | 13 px | 1.4 | Tags, captions |
| `text-sm` | 14 px | 1.45 | Labels, margin notes |
| `text-base` | 16 px | 1.55 | Body (serif: slightly more line height than sans) |
| `text-lg` | 20 px | 1.4 | Ledes |
| `text-xl` | 26 px | 1.2 | Page titles |
| `text-verdict` | 52 px, `clamp(40px, 8vw, 52px)` | 1 | The verdict word |

- Reading measure: **at most 65 characters** for the idea and notes (`max-width: 65ch` on text blocks).
- Headings: sentence case, weight 600, never all caps, never underlined.
- Bold or italic, never both. Italic is reserved for margin notes.
- Real typographic characters in both languages: curly quotes (“ ” in English, « » or “ ” in Spanish),
  en dash for ranges (2–4 weeks), `&nbsp;` before units (1.500&nbsp;€, 30&nbsp;días).
- Tabular figures (`font-variant-numeric: tabular-nums`) for scores.

## Spacing and layout

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64.
- Page: one centred column, `max-width` 1040 px, 16 px side padding on mobile, 32 px from 768 px.
- Left-aligned text everywhere; nothing is centred.
- Corners: 3 px on fields and buttons, 4 px on the page frame. No shadows.

### The manuscript layout (analysis and verdict pages)

```
Desktop (≥ 768 px)                              Mobile
┌──────────────────────────────┬────────────┐   ┌──────────────────────┐
│ Claim (serif, ink)           │ Margin note│   │ Claim                │
│ ................  [Estimated]│ (red,      │   │ [Estimated]          │
│                              │  italic)   │   │ ┃ Margin note (red)  │
│ [Agree] [Disagree]           │            │   │ [Agree] [Disagree]   │
│ ┃ Your reply (blue)          │            │   │ ┃ Your reply (blue)  │
├──────────────────────────────┼────────────┤   ├──────────────────────┤
│ Next claim…                  │            │   │ Next claim…          │
```

On desktop the notes sit in a right-hand column about 36% wide, aligned to the top of their claim. On
mobile they move directly under the claim, keeping the coloured left rule, so the reading order stays
claim → critique → reply.

## Components

| Component | Spec |
|---|---|
| **Text field** | White, 1 px `control-border`, 3 px radius, serif 16 px inside (it is part of the manuscript), visible label above in Public Sans 600 14 px; "(optional)" in graphite |
| **Primary button** | `ink` fill, white Public Sans 600, 12×18 px padding, at least 44 px tall. Label says the action: "Analyse my idea" / "Analizar mi idea" |
| **Agree / disagree toggle** | Two segments, 1 px `control-border`; the selected one fills with `founder`. A real radio group (`role="radiogroup"`), keyboard operable |
| **Margin note** | Source Serif italic 14 px, `critic` colour, 2 px left rule in the same colour, a short bold lead in roman ("No data.", "High risk.") so meaning does not depend on colour |
| **Reply** | Like a margin note but in `founder` blue |
| **Estimated tag** | Public Sans 600 11 px, graphite text, 1 px border, 2 px radius, sentence case ("Estimated" / "Estimado") |
| **Ruling** | Inline lead in the critic's note: "Accepted", "Partly accepted", "Rejected" |
| **Verdict** | The word alone in Source Serif 700 at `text-verdict`, in its verdict colour, with "Verdict after round N" above in graphite |
| **Scores** | Borderless table: axis name left, `7/10` right, tabular figures, a hairline `rule` between rows |
| **Experiment** | `ink` 2 px left rule, serif 16 px, starts with the plain label "Experiment for the next 30 days:" |
| **Waiting state** | The page title plus one line of status ("Reading your idea…"), updated by polling; no spinner carousel, no fake progress bar |
| **Error** | Red left rule like a note, says what happened and what to do ("The analysis took too long. Try again."), never apologises |

## Motion

Almost none. A margin note fades in (150 ms) when its analysis arrives; the verdict appears without
animation. Everything respects `prefers-reduced-motion`.

## Accessibility checklist

- Text contrast AA (values above), control borders at least 3:1, visible focus ring (2 px `founder`, 2 px offset).
- Every field has a visible label; errors appear next to the field and are announced (`aria-live`).
- Colour is never the only signal: notes have text leads, the verdict is a word, toggles have labels.
- Works from 320 px wide, with zoom to 200%, and by keyboard alone.
- `lang="en"` / `lang="es"` on `<html>` so screen readers and hyphenation use the right language.

## Do not

- Cream backgrounds, terracotta accents, gradient washes, drop shadows, glassmorphism.
- Cards around everything, or one border radius for every element.
- All-caps labels, eyebrows above headings, `·`-joined meta strings, `→` appended to buttons.
- Emoji as icons. If an icon is ever needed, use a simple stroke SVG with an accessible label.
