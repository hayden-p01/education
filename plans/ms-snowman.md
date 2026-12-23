# Ms. Snowman: the beginner track

Status (2026-12-23): **ML is complete, and the user approved publishing it with only Ms. Snowman.** CV and LLM have lessons 1 to 3 built and are building 4 and 5; neither track is published. The user asked to continue both before giving feedback on lessons 1 to 3. The usual rule is that the user reviews each batch before the next one starts. ML lesson 03 is the style reference for all three courses: things the reader recognizes, a surprise they find by playing, few numbers in the text. Branches: `ml-dl`, `cv-course`, `llms`. Linear algebra is paused meanwhile.

"Ms. Snowman" is the user's chosen name for the track. Use it as written. Don't explain it or build a backstory for it unless the user asks.

## Decisions (agreed with the user)

- **A separate track inside each course's app**, not a per-page setting and not a separate course. It has its own short lesson list under `/snowman/...`, its own sidebar, and shares widgets, glossary and theme with the course.
- **A header switch, "Ms. Snowman / Full"**, changes which lesson list you see. Direct URLs always work.
- **Links both ways.** A Snowman lesson ends with "Go deeper" links to exact full lessons. Those full lessons link back with "Simpler version". Hide a link whose target doesn't exist yet.
- **A lane on the home page** for readers with no background, with no prerequisites. Built with the ML launch: a live course with a `beginner` entry in `courses.json` gets a card (see README).
- **Foundational math courses don't get this track.**
- **Ms. Snowman comes first in every course.** The ML and LLM courses each get a one-page outline of the full course, then their Snowman track, then detailed lessons later. No stub pages for the detailed lessons.
- **ML is the shared base.** General machine learning ideas are taught once, in the ML track. Reading order: ML, then CV or LLM in either order.
- **One course, "LLMs and language".** NLP is its opening part, not a separate course.

## The reader

See "The Ms. Snowman reader" in AGENTS.md: a graduate from outside computer science and AI who doesn't program.

## The format

- 10 to 15 minutes per lesson, about 10 to 12 lessons for CV and LLM, 7 for ML. One question per lesson, asked in everyday words.
- **Intuition is everything.** Play or picture first, then words. The reader should be able to retell the idea to a friend afterwards.
- **No required code or formulas.** An optional, closed "Peek under the hood" fold may show a little of either. Skipping every fold must cost nothing.
- **Every main analogy has a "Where the analogy breaks" note.** Simple must not mean false: a claim that the full lesson would contradict is a bug.
- Every technical term gets a plain-words definition at first use. Few terms per lesson.
- No Snowman lesson assumes a later one, or any full lesson. CV and LLM lessons may build on ML Snowman lessons: each one that does opens with a reminder of at most two sentences and a link, so a reader who skipped ML isn't stuck.
- Examples come from everyday life. Shelf counting, fall detection and food portions work well too.
- Facts that go stale (model names, context sizes, benchmarks) are web-verified and kept in clearly dated boxes. The main text sticks to ideas that last.
- Site rules in AGENTS.md still apply: themes, contrast, 400px width, reduced motion, no external requests.

## Steps

1. Layouts, approved by the user.
2. Skeleton: the track in the app plus one finished sample lesson per course. The ML course builds the track framework (portable, in `src/track/`) and the first sample. CV and LLM build their samples in parallel and copy the framework once its README says READY. The user reviews the samples before any more lessons are written.
3. Fill, two lessons per batch per course, each batch reviewed by the user.
4. Publish only when the user says so.

## Who does what

The main session coordinates and makes every shared change (`courses.json`, `home/`, `scripts/`, AGENTS.md, README, `plans/`) on `home`. Smaller-model sessions own the design and implementation of each course and edit only their own course folder.

| Work | Branch | Worktree |
|---|---|---|
| Shared | `home` | `../education-home` |
| ML | `ml-dl` | `../education-ml` |
| CV | `cv-course` | `../education-cv` |
| LLM | `llms` | `../education-llms` |

## The ML track: working lesson list

The addresses are fixed so the CV and LLM layouts can link to them. Titles and content are the ML owner's to improve. A change to an address goes through the coordinator.

| # | Route | Question | One idea |
|---|---|---|---|
| 01 | `/snowman/01-learning-from-examples` | How can a computer learn something nobody wrote down? | Show it examples instead of writing rules |
| 02 | `/snowman/02-things-as-numbers` | How do you describe a fruit in numbers? | Everything becomes measurements; similar things land close together |
| 03 | `/snowman/03-drawing-the-line` | How does it tell an apple from a banana? | Recognizing a pattern means drawing a line between groups |
| 04 | `/snowman/04-getting-better` | How does it get better? | Measure how wrong it is, nudge the dials, repeat |
| 05 | `/snowman/05-learned-or-memorized` | Did it learn, or just memorize? | Test it on examples it has never seen |
| 06 | `/snowman/06-neural-networks` | What is a neural network? | Many simple steps stacked, each building on the last |
| 07 | `/snowman/07-good-enough` | When is "95% right" not good enough? | Mistakes have different costs, and bad examples teach bad habits |

- One fruit-sorting example runs through most of the track. Lesson 07 uses the fall alarm and covers the score cut-off (misses against false alarms).
- The shared word list is in `ml-dl/docs/SNOWMAN_OUTLINE.md` (branch `ml-dl`). CV and LLM reuse its definitions word for word.
- The "desk of dials" is the shared analogy for training, used the same way in all three courses.
- **CV is 11 lessons:** its "learn from examples" and "how sure is sure enough" lessons moved here, and "how can a computer make a picture that never happened?" was added.
- **LLM stays at 12 lessons.** Its course name is "Tokens to Agents" (working name; the slug stays `llms`).
- The reading-time estimate skips the closed "Peek under the hood" fold. Snowman lessons don't count towards the home page "Upgraded U / M".
- Course name for ML: "Lines to Layers" (working name; the slug stays `ml-dl`). ML goes live with only Ms. Snowman; its detailed lessons come later.
