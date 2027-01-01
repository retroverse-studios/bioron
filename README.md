# BIORON

A computer from 1977 says it knows what sort of day you are having. Test it on yourself, at **https://bioron.retroverse.studio/**.

Biorhythms were a craze in the 1970s. Three waves are supposed to run your body, your feelings and your mind, in 23, 28 and 33 days, from the day you are born. **It is for fun.** There is no scientific evidence that biorhythms work, and nothing here predicts anything. The sums are real, and so is the test. The waves are not.

## How the test goes

1. Put in your birthday. Every evening for 33 days, or 66, say how your body, your feelings and your mind were: better than usual, about the same, or worse.
2. The chart stays hidden until the end, because somebody who knows that a bad day is due might have one.
3. At the end the waves are printed over the diary, and you see how often they were right.
4. Then the diary is held against every birthday the waves can tell apart. There are 21,252. If the waves were real, yours would fit better than nearly all the others.

You can choose who the computer talks like, from a pirate captain to somebody with no jokes at all. The plain words about what a result means stay the same.

Two made-up diaries show how it ends, so nobody has to wait a month. In one, somebody tossed a coin. In the other the waves are real.

## Why it counts birthdays

Counting how often the waves were right is not enough. Good days come in runs, and so do the halves of a wave, so one good fortnight can look like a miracle. A diary full of runs looks just as good to thousands of other birthdays, so holding it against all of them takes the runs into account. `tools/power.py` tried it on made-up diaries. With a coin, with good and bad spells, or with one mood for everything, about one diary in twenty got into the top twentieth, which is what luck should do. If the waves were right three days in four, 33 days put nearly everybody there.

## Privacy

There is no account and no server. The birthday and the diary are in the browser's own storage, and in a file if you save one.

## Running it

It needs Node 20 or later and [pnpm](https://pnpm.io/).

    pnpm install
    pnpm dev
    pnpm test
    pnpm build
    node tests/look.mjs OUT

The last one comes after a build. It plays the page in Chrome, and leaves pictures in the folder OUT.

The sums are in `src/core/`, with no page in them, and the page is in `src/ui/`. What each voice says is in `src/core/voices/`. The [brief](BRIEF.md) has the plan and the [journal](JOURNAL.md) says how it goes.

## The family

[BIORON for the Atari 2600](https://bioron-2600.retroverse.studio/) is the cartridge this comes from, and its manual has the history. They are two of [the Fortune Machines](https://fortune.retroverse.studio/).

## Who made this, and how

BIORON is made with the help of generative AI models, under the direction of Michael Borck. [`AI-USE.md`](AI-USE.md) says which parts, and how the work is checked.

## Licence

The code is under the MIT licence ([`LICENSE`](LICENSE)). The words and pictures are under CC BY-NC-SA 4.0 ([`LICENSE-DOCS`](LICENSE-DOCS)).
