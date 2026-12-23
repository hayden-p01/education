# Conventions: Lines to Layers, Ms. Snowman track

The full course will add its notation here. The track has no notation: no formulas outside "Peek under the hood".

## Words
- Use the shared word list (`src/track/mlTerms.ts`, the table in `SNOWMAN_OUTLINE.md`) word for word. Define each word at first use with `<NewWord id="…" />`. CV and LLM copy it, so a change here changes them.
- American spelling. "Fruit" for the plural.
- "Score" is not a percentage chance. A model does not "understand", and a network does not work like a brain.

## Fruit data
- Invented, and labeled as invented on the page. `src/content/snowman/logic/fruit.ts` holds it.
- Length in centimeters (axis 4 to 24). Yellowness 0 to 10. One grid square is 2 cm or 1 step of yellow, and a score is a distance counted in grid squares.
- Apples run red to yellow, bananas green to yellow. Shape, not color, says which fruit is which.
- A dashed ring means "on the wrong side".

## Color
Theme tokens only (`src/styles/tokens.css`), including the `--fruit-*` tokens. Never rely on color alone.
