# Ms. Snowman: the machine learning track (spec)

Status: **layout approved**. Built: the app, `src/track/` and all seven lessons. Course name: "Lines to Layers". Binding spec: `plans/ms-snowman.md` (branch `home`). Reader: "The Ms. Snowman reader" in `AGENTS.md`. This is the first track to read: the computer vision (CV) and language (LLM) tracks build on it.

## 1. The arc

Some things, like telling an apple from a banana, are easy to do and very hard to write down as rules, so we show a computer examples instead. We turn each fruit into numbers, separate the groups with a line, and let the computer improve that line by measuring how wrong it is. Then we ask whether it learned or only memorized, and stack many simple lines into something that can draw far more complicated shapes. The track ends where a sensible user needs to be: one accuracy number does not say which mistakes a system makes, or who pays for them.

## 2. Lessons

**Shape of every lesson** (10 to 15 minutes): the question, with a reminder of at most two sentences about earlier lessons; play first; the idea in words with its analogy; **Where the analogy breaks**; a second play where listed; **Trust it for / Be careful when**; **Tell a friend**; a closed **Peek under the hood** fold; **Go deeper**.

**Data.** Drawn fruit with measurements we make up to look realistic, labeled on screen as invented. Every toy runs in the browser from code and files shipped with the app. Where a play says "model", a real small model is fitted live; hand-made rules are labeled as such.

Numbers under "Go deeper" are lessons in `OUTLINE.md`. They do not exist yet, so the links stay hidden.

### 01 How can a computer learn something nobody wrote down?

- **Route:** `/snowman/01-learning-from-examples`
- **Builds on:** nothing
- **One idea:** Instead of writing rules, we show a computer examples with the right answers and let it work out how to answer new ones.
- **Analogy:** A new worker at a fruit packing shed who gets no rulebook, only crates that someone else has already sorted.
- **Where it breaks:** The worker arrives knowing what fruit is and can learn from a handful. The program starts with nothing except what it is given about each fruit, usually needs many more examples, and never knows that a banana is food. It can copy the sorter's mistakes as faithfully as the good choices.
- **Play:**
  - *Write the rule yourself.* Two sliders ("longer than" and "yellower than"), four easy fruit, then eight. A green banana, a yellow apple and a tiny banana mean no setting gets all eight (best: seven).
  - *Now only sort.* Put four fruit in two crates; the program names twelve new ones by copying the most similar. Move one to the wrong crate and three answers flip.
- **Everyday:** Gmail identifies similar emails as spam more efficiently as you report more. Checked December 2026: `https://support.google.com/mail/answer/1366858`.
- **New terms:** example, label, model.
- **Go deeper:** 00 The map.

### 02 How do you describe a fruit in numbers?

- **Route:** `/snowman/02-things-as-numbers`
- **Builds on:** 01
- **One idea:** Describe every thing with the same measurements. Each thing becomes a point, and things that measure alike land close together.
- **Analogy:** A map where a fruit's address is its measurements.
- **Where it breaks:** "Close" depends entirely on what you chose to measure and on how the numbers are scaled: measure length in millimeters instead of centimeters and the nearest neighbor can change unless the program rescales. Real systems use far more than two numbers, which no flat map can show. For photos and text, models usually work out their own numbers instead of using ones a person chose.
- **Play:**
  - Measure three drawn fruit with a ruler and a color strip, guess where each lands on the map, then measure the rest.
  - Choose which two measurements make the map (length, yellowness, weight, sticker number), guessing first. Two mystery fruit show their three nearest neighbors, which change with the map.
- **Everyday:** A clothing size chart turning height and waist into a size.
- **New terms:** measurement (engineers say "feature").
- **Go deeper:** 00 The map; 10 Neighbors, trees and ensembles.

### 03 How does it tell an apple from a banana?

- **Route:** `/snowman/03-drawing-the-line`
- **Builds on:** 02
- **One idea:** One way to recognize a pattern is to draw a line between the groups. A new thing gets the name of the side it lands on.
- **Analogy:** A fence across a field: whatever stands on this side is called an apple.
- **Where it breaks:** The boundary need not be straight, there can be many groups, and with many measurements it lives in a space nobody can picture. Some methods draw no line in advance (lesson 01's "most similar fruit" is one). A plain two-way line puts every spot on one side or the other, so a lemon still gets called an apple or a banana.
- **Play:**
  - *Draw the line,* in three steps on 15 apples and 15 bananas: an upright line (length only, at best 5 wrong), a flat line (color only, at best 8), then both ends free (at best 1, a long, yellowish apple). Handles work by mouse, finger and arrow keys.
  - *New arrivals:* drop a new apple, a new banana, a lemon or a cucumber onto the reader's line (or a good one) and read its name and **score** (distance from the line in grid squares). The lemon and the cucumber are called bananas, with high scores.
- **Everyday:** The SpamAssassin spam filter adds up points for warning signs and calls an email spam at a set total (5 by default). Checked December 2026: `https://spamassassin.apache.org/full/3.4.x/doc/Mail_SpamAssassin_Conf.html`.
- **New terms:** dividing line, score.
- **Go deeper:** 04 Logistic regression and softmax.

### 04 How does it get better?

- **Route:** `/snowman/04-getting-better`
- **Builds on:** 03
- **One idea:** Put a number on how wrong the line is, nudge its dials in the direction that lowers that number, and repeat.
- **Analogy:** The **desk of dials**, shared with the CV and LLM tracks. Each setting of the dials gives a different model. After measuring how wrong the results are, every dial is turned a hair toward "less wrong".
- **Where it breaks:** Our line has three dials; large models have billions, and there a single dial usually means nothing by itself. Nobody turns dials one at a time to find out what helps: the direction for all of them is calculated together. Less wrong on the examples is not the same as doing what you meant, and the nudging can stall short of the best setting.
- **Play:**
  - *Two dials and a wrongness bar.* Guess whether the bar moves when no fruit changes sides, then turn tilt and position and see that it does.
  - *Let the computer turn the dials.* A real three-dial model is fitted in the browser: nudge once or keep nudging (60 and stop), with four step sizes. Huge steps overshoot; with the medium step the count of wrong fruit can rise by one while the score still falls.
- **Everyday:** Adjusting a shower tap until the water is right, a little at a time.
- **New terms:** dial (engineers say "parameter"), wrongness score ("loss"), training.
- **Go deeper:** 01 Fitting a line; 02 Gradient descent; 03 Where losses come from.

### 05 Did it learn, or just memorize?

- **Route:** `/snowman/05-learned-or-memorized`
- **Builds on:** 03, 04
- **One idea:** Doing well on the examples it practiced on proves little. Keep some examples hidden and test on those.
- **Analogy:** A student who has learned last year's answer sheet by heart.
- **Where it breaks:** Memorizing and learning are not either-or: a large model can memorize some examples and still handle new ones well. A good hidden test only vouches for cases like the ones in it. And a test stops being fair once you keep adjusting the model to pass it.
- **Play:**
  - *Get full marks.* 30 fruit plus 4 odd ones; follow more closely until practice reads 34 of 34, guess, then reveal 19 hidden fruit (9 right). A looser setting gets 18. The page then says those hidden fruit helped choose and are no longer a fair test.
  - *Yellow bananas only.* 10 of 10 on new yellow fruit, 0 of 8 on a crate of green bananas.
- **Everyday:** Practicing only the driving test route.
- **New terms:** practice examples ("training set"), hidden examples ("test set"), memorizing ("overfitting").
- **Go deeper:** 05 Generalization; 06 Regularization.

### 06 What is a neural network?

- **Route:** `/snowman/06-neural-networks`
- **Builds on:** 03, 04
- **One idea:** Many simple steps stacked in layers. Each step is close to lesson 03's line, and later layers combine what earlier ones found into more complicated shapes.
- **Analogy:** A panel of line drawers. Each looks at the fruit and reports how far onto their side of their own line it falls; the next person adds up those reports, giving each its own weight.
- **Where it breaks:** Nobody discusses or votes: each step is a small sum followed by a simple bend (for example, "pass nothing on below zero"). Without that bend, any stack of lines is still just a line. Nobody assigns the lines; training finds them, and inner steps often match no idea we have a word for. The name comes from nerve cells, but the resemblance is loose, and it does not work like a brain.
- **Play:** 27 invented peaches on softness and sweetness; the 9 good ones sit in the middle.
  - *Fence in the good peaches.* One, two or three lines, set by turn and slide; a peach is just right only if every line says yes. Best possible: 10 wrong, 2 wrong, 0 wrong.
  - *Let it find the lines itself.* A real network (1, 2, 3 or 6 steps with a "pass nothing on below zero" bend) is trained in the browser; "New start" cycles 20 starting points; each step's line can be shown. 1 and 2 steps never fence them in; 3 and 6 always do from these starts. The start is helped (lines face different ways, every report counts against), and the page says a fully random start often gets stuck.
- **Everyday:** Voice typing on a phone. Checked December 2026: `https://research.google/blog/an-all-neural-on-device-speech-recognizer/` (March 2019: Gboard speech input, Pixel phones, American English, an all-neural on-device recognizer).
- **New terms:** neural network, layer.
- **Go deeper:** 12 Layers and activations; 13 Backpropagation and autograd; 14 Keeping deep networks trainable.

### 07 When is "95% right" not good enough?

- **Route:** `/snowman/07-good-enough`
- **Builds on:** 03, 05
- **One idea:** One accuracy number hides which mistakes a system makes, and to whom.
- **Opening hook:** 1,000 short video clips, 10 with a fall. A system that never raises the alarm is 99% right.
- **Analogy:** A smoke alarm's sensitivity. Set it eager and it shouts at toast; set it calm and it may sleep through a fire.
- **Direction, stated on the widget:** sensitivity and cut-off run opposite ways. The slider is labeled "lower cut-off = more sensitive alarm: fewer misses, more false alarms".
- **Where it breaks:** A score is not a reliable percentage chance: "0.9" need not mean right nine times in ten. Moving the cut-off only trades one mistake for the other; reducing both takes a better model, camera or examples. A smoke alarm's designers know what it senses, while a learned system can lean on clues nobody chose and can be far worse for some people than for others.
- **Play:**
  - **Which mistake?** 1,000 invented clips with made-up scores, 10 falls. The cut-off starts at "never alarm" (99% right, every fall missed). Catching all 10 falls disturbs 250 nights. Falls are drawn as people, false alarms as one square per night. A missed fall worth 1, 20 or 200 false alarms puts the cheapest cut-off at 70, 45 or 20.
  - **Who gets the mistakes?** A dividing line fitted live to 40 invented practice clips (speed of the drop, how low the body ends), none with a walking frame: 50 of 55 test clips right, 0 of 5 walking-frame falls caught. With 16 walking-frame examples added: 53 of 55, 4 of 5, one new false alarm among the others. Labeled on the widget as an invented illustration.
- **Bad examples, in the text:** wrong labels, missing groups and old habits copied from past decisions. Also said plainly: bias is not only a data problem. It can come from what is measured, what the model is told to get right, the cut-off, and where the system is used.
- **Everyday:** Spam folders and medical screening. Checked December 2026: `https://www.cancer.gov/about-cancer/screening/patient-screening-overview-pdq` (both kinds of wrong screening result).
- **Ends with** a short wrap-up of the seven lessons, naming the CV and LLM tracks without links.
- **New terms:** cut-off ("threshold"), miss, false alarm.
- **Go deeper:** 07 Measuring classifiers; 08 Calibration; 09 Data goes wrong.

**Length of lesson 07.** It fits: about 9 minutes by the build estimate, so the 08 split is not needed.

### Shared word list

CV and LLM reuse these definitions word for word.

| Term | Plain definition | First in |
| --- | --- | --- |
| example | one case shown to the computer, such as one fruit | 01 |
| label | the right answer attached to an example | 01 |
| model | the thing learning produces: it takes in a new case and gives back an answer | 01 |
| measurement (feature) | one number that describes a thing | 02 |
| dividing line | the boundary a model uses to put things on one side or the other | 03 |
| score | a number saying how strongly a model leans toward an answer; not a reliable percentage chance | 03 |
| dial (parameter) | a number inside a model that training adjusts | 04 |
| wrongness score (loss) | a number for how far off a model's answers are; lower is better | 04 |
| training | adjusting a model's dials using examples | 04 |
| practice examples (training set) | the examples a model learns from | 05 |
| hidden examples (test set) | examples kept back to check the model on cases it has not seen | 05 |
| memorizing (overfitting) | fitting the practice examples' quirks, so that new cases go worse | 05 |
| neural network | a model made of many simple steps, each a small sum and a bend, arranged in layers | 06 |
| layer | a group of steps that work side by side and pass their results to the next group | 06 |
| cut-off (threshold) | the score at which the system acts, for example raises the alarm | 07 |
| miss | something that was there and the system did not flag | 07 |
| false alarm | the system flagged something that was not there | 07 |

### Order check

| Lesson | 01 | 02 | 03 | 04 | 05 | 06 | 07 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Builds on | none | 01 | 02 | 03 | 03, 04 | 03, 04 | 03, 05 |

## 3. Handover: what CV and LLM can rely on

CV and LLM numbers follow the "Builds on (ML)" lines of their approved layouts.

| After ML lesson | Idea the reader has | CV lessons | LLM lessons |
| --- | --- | --- | --- |
| 01 `/snowman/01-learning-from-examples` | examples instead of rules; example, label, model | 03, 04, 05, 07, 09, 10 | 1 |
| 02 `/snowman/02-things-as-numbers` | things as numbers; alike means close | 09 | 3, 11 |
| 03 `/snowman/03-drawing-the-line` | a boundary; a score | none (CV 03 and 04 use "score") | none |
| 04 `/snowman/04-getting-better` | desk of dials, wrongness, training | 03, 10 | 6, 7, 10 |
| 05 `/snowman/05-learned-or-memorized` | test on unseen cases; memorizing | 11 | 6, 9 |
| 06 `/snowman/06-neural-networks` | layers of simple steps | 03 | 4, 5 |
| 07 `/snowman/07-good-enough` | cut-off, misses, false alarms, uneven errors | 04, 11 | 7, 9, 12 |

Their reminders make claims that the ML lessons must state when written: what counts as "wrong" is chosen by people (lesson 04); a model still answers for things unlike anything it saw (05); a model copies what it is shown, including what nobody intended (07).

LLM note: its "probability" (a next word's chance) is a different thing from our "score". The LLM track should say that a model's shares add to 100 without being guaranteed truthful or well calibrated.

## 4. Technical design (as built; see `src/track/README.md` for how to copy it)

A new app in `ml-dl/`. Snowman lessons live in their own list, so the full course's counts, prev/next and tests never see them.

**Shell.** Copied from `linear-algebra` and stripped. Pyodide, notebooks, the intuitions page, advanced mode, skim mode and the full-course page and home are left out until the first full lesson needs them. Progress and theme keys become `ml-dl-...`.

**Portable framework, `src/track/`** (copied unchanged to CV and LLM). It never imports a course's registry. It imports only shared components that every shell has (`Widget`, `Controls`, `Fig`, `useAnimation`), and each course passes its own data in.

| File | Holds |
| --- | --- |
| `types.ts` | `TrackEntry` (a `RouteEntry` plus `deeper: string[]` and `reminder?`) and `TrackConfig` |
| `trackRegistry.ts` | `makeTrack(track, full)`: prev/next, `deeperFor`, `simplerFor` |
| `TrackHome.tsx`, `TrackSidebar.tsx`, `TrackSwitch.tsx` | home, sidebar, header switch |
| `TrackPage.tsx` | the frame of a lesson page, including stubs |
| `DeeperLinks.tsx`, `SimplerVersion.tsx` | links down and links back |
| `Reminder.tsx` | the "reminder from an earlier course" box, see below |
| `lesson.tsx` | `Analogy` (with a required `breaks` prop), `NewWord`, `Trust`, `TellAFriend`, `Peek`, `DatedBox` |
| `mlRoutes.ts` | snapshot of the seven ML routes and titles, `findMlRoute`, `mlHref`, `ML_PUBLISHED` |
| `mlTerms.ts` | snapshot of the shared word list |
| `track.css` | styles from theme tokens only |

Per course: `src/content/snowman/` with `config.ts`, `index.ts` (the lesson list), `glossary.ts`, `pages/`, `widgets/` and `logic/` (pure functions: nearest neighbors, line fit, tiny network). Following the `content/<area>/index.ts` pattern, `readingTime.ts` and `postbuild.mjs` find the lessons on their own.

**The reminder box.** A lesson entry may carry `reminder: { text, ml }`: at most two sentences and the ML routes they come from (CV lesson 03 cites three lessons). The text always shows, so a reader who skipped ML can carry on; the links are plain cross-app `<a>` links that show only once ML is published. The form `reminder: { text, here }` links to earlier written lessons of the same track.

**With no full lessons** (ML and LLM at first): `/` shows the track home, and the switch, "Go deeper" and "Simpler version" are not rendered. All of this follows from the full list being empty, with no flag to flip later. `deeper` names planned routes listed in `src/content/fullPlan.ts` (taken from `OUTLINE.md`), so typos are caught now and each link appears when its lesson ships. "Simpler version" is derived from `deeper`, never written by hand.

**What a host course wires up:** the routes, `TrackSwitch` in the top bar, `TrackSidebar` under `/snowman`, `SimplerVersion` on full lessons, search over the current track, a progress store apart from the full course (`ml-dl-snowman-progress-v1` here), `lessonMeta.mjs` skipping `snowman`, and `readingTime.ts` skipping `Peek` and counting text in `src/track`. At 400px the switch must be checked in each host, since ML has no full lessons to show it with.

**Links from CV and LLM to ML** follow `cv-course/src/content/laRoutes.ts`: `mlHref(path)` returns `${BASE_URL}../ml-dl${path}`. `mlRoutes.test.ts` compares the snapshot with `../ml-dl/src/content/snowman/index.ts` when that folder is present (a branch worktree may not have it, so the test then skips). It also checks `ML_PUBLISHED` against `ml-dl`'s status in `courses.json`, so the live site never links to a missing page. CV also uses `deeper` for its own two-way links.

**Tests**
- `src/track/track.test.tsx`: each lesson builds only on earlier Snowman lessons; every `deeper` route is in the plan; with an empty full list no switch or deeper link renders, and with a sample list they do; every `Analogy` has a break note; heading ids match; no code outside `Peek`; each lesson is at most 15 minutes.
- `src/track/Reminder.test.tsx`: renders up to two sentences and rejects a third; each `ml` route exists in `mlRoutes.ts` and each `here` route is an earlier lesson; cross-app hrefs are `${BASE_URL}../ml-dl/snowman/...` on plain links; with `ML_PUBLISHED` false the text shows with no link; an entry without a reminder renders no box.
- `src/track/mlRoutes.test.ts`: as above, and `mlTerms.ts` matches the glossary.
- `src/content/snowman/logic/*.test.ts`: the toys show what the text claims. No single-measurement cut does well on the lesson 03 fruit but a slanted line does much better; three line drawers can fence in the lesson 06 patch and one or two cannot; the walking-frame group is failed until it is added; "never alarm" scores 99%; the closest-following setting gets 100% on practice and less on hidden fruit.

## 5. Decisions

Lesson 03 is the finished sample. The full course gets one architectures lesson (17). ML may go live with only Ms. Snowman, when the user says so.

## To verify before publishing

- Every "Fact checked" box has its source recorded in the lesson's section above. Lessons 04 and 05 use everyday pictures (a shower tap, a driving test route) that claim no fact, so they have no "Fact checked" box.
- That every invented dataset behaves as each play describes (covered by the logic tests).
