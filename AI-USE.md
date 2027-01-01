# How AI was used

BIORON is made with the help of generative AI models. This page says what they did, what I did, and how the work is checked. It covers the work up to 2027-01-01: a brief, the test, the page, and eleven more voices.

## What generative AI models did

- **The brief.** Suggested building it around a test on yourself, and wrote [`BRIEF.md`](BRIEF.md).
- **The test.** Worked out how to score a diary fairly, tried it on made-up diaries, and wrote the code.
- **The page.** Designed it, and wrote its code and all its words, with eleven more voices for the machine.
- **The picture.** An image model painted the machine for the cartridge's trailer. [The cartridge's art page](https://bioron-2600.retroverse.studio/art.html) has the words it was given.
- **The automated tests and the documents.** Wrote them.

## What I did

I asked for a big version of the cartridge, and agreed to build it around testing the waves on yourself, with a whole life on one strip and more people on a chart to follow. I asked for the voices that NUMERON and ASTRON have. I asked for it to be plain that this is for fun and that there is no scientific evidence for it.

I am not an expert on statistics or on web pages.

## What AI did not make

- **The tools:** [React](https://react.dev/), [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) and TypeScript. The lettering is IBM Plex Mono, by Mike Abbink and Bold Monday, and Alegreya Sans, by Juan Pablo del Peral.
- **The three waves.** Wilhelm Fliess, Hermann Swoboda and Alfred Teltscher thought of them.
- **Trying the other answers to see how special yours is.** Statisticians have done that for about a century, and call it a permutation test.

## How the work is checked

- I check the work by using it. I do not review the code line by line; the automated checks below do that job.
- `pnpm test` compares the score with a slow one that goes through all 21,252 birthdays one at a time. It scores hundreds of made-up diaries, and checks that luck does not get through more often than it should. It saves diaries and loads them, and gives the page files with mistakes in them. It checks that every voice has something of its own for every result, and looks for remarks that might give the chart away.
- `node tests/look.mjs OUT` has all twelve voices speak on the front, after a day is filled in and at the end, in Chrome, in a wide window and a phone's. It checks that the figures and the plain words stay the same.
- A program opened the page at two sizes, started a test, filled in days, missed some, changed an answer, finished, saved, deleted and loaded the diary again, and looked for errors.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/bioron/issues) or send a pull request.

## The project history

Commits that a model helped with carry a `Co-Authored-By` line. So far that is all of them.
