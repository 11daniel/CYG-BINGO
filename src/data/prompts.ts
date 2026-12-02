import { BingoSquareData, PromptDefinition } from '../types';

/**
 * All 25 CYG Christmas icebreaker prompts provided by the user.
 * 24 prompts populate the default 5x5 card (around the center FREE SPACE),
 * and shuffling draws 24 from the full 25-prompt pool.
 */
export const ALL_PROMPTS: PromptDefinition[] = [
  // Row 1 (0-4) — designed so Demo Fill populates 0-3 (Photo, Video, Photo, Text)
  // and leaves index 4 ready to trigger a 5-in-a-row Bingo win.
  {
    id: 'food-gathering',
    prompt: 'Take a selfie with someone in charge of the food for gatherings',
    proofType: 'photo',
  },
  {
    id: 'verse-other-lang',
    prompt: 'Can recite any verse in another language',
    proofType: 'video',
  },
  {
    id: 'ugly-sweater',
    prompt: 'Has an ugly Christmas sweater',
    proofType: 'photo',
  },
  {
    id: 'home-alone',
    prompt: 'Watches Home Alone for Christmas',
    proofType: 'text',
  },
  {
    id: 'waits-christmas-day',
    prompt: 'Waits to open gifts on Christmas Day',
    proofType: 'text',
  },

  // Row 2 (5-9)
  {
    id: 'big-4-student',
    prompt: 'A student from the Big 4 (DLSU, UP, UST, ATENEO)',
    proofType: 'photo',
  },
  {
    id: 'catch-up-sleep',
    prompt: 'Plans to catch up on sleep',
    proofType: 'text',
  },
  {
    id: 'youth-camp-2026',
    prompt: 'Take a selfie with someone going to CYG Youth Camp 2026',
    proofType: 'photo',
  },
  {
    id: 'outside-metro-manila',
    prompt: 'Born outside Metro Manila',
    proofType: 'text',
  },
  {
    id: 'first-timer-cyg',
    prompt: 'First-timer in CYG',
    proofType: 'text',
  },

  // Row 3 (10, 11, [FREE], 13, 14)
  {
    id: 'finds-67-funny',
    prompt: 'Finds 67 Funny',
    proofType: 'video',
  },
  {
    id: 'recite-bible-verse',
    prompt: 'Can recite any Bible verse',
    proofType: 'video',
  },
  {
    id: 'photo-with-pastor',
    prompt: 'Take a Photo with a Pastor',
    proofType: 'photo',
  },
  {
    id: 'shorter-than-5ft',
    prompt: 'Shorter than 5 feet (and proud)',
    proofType: 'photo',
  },

  // Row 4 (15-19)
  {
    id: 'jumping-jacks',
    prompt: 'Tell someone to teach you how to do jumping jacks',
    proofType: 'video',
  },
  {
    id: 'pizza-crust-first',
    prompt: 'Eats pizza crust first',
    proofType: 'text',
  },
  {
    id: 'no-missed-devotions',
    prompt: 'Didn’t miss any devotions this week',
    proofType: 'text',
  },
  {
    id: 'avengers-doomsday',
    prompt: 'Is going to watch Avengers Doomsday',
    proofType: 'text',
  },
  {
    id: 'photo-cyg-officer',
    prompt: 'Take a photo with a CYG officer',
    proofType: 'photo',
  },

  // Row 5 (20-24)
  {
    id: 'jose-marie-chan',
    prompt: 'Knows Christmas in Our Hearts by Jose Marie Chan (by heart)',
    proofType: 'video',
  },
  {
    id: 'hot-chocolate',
    prompt: 'Favorite drink is hot chocolate',
    proofType: 'text',
  },
  {
    id: 'exchange-gift',
    prompt: 'Did an exchange gift with friends',
    proofType: 'photo',
  },
  {
    id: 'year-long-devotion',
    prompt: 'Has a year-long Bible devotion plan ongoing/finished',
    proofType: 'text',
  },
  {
    id: 'already-bought-gifts',
    prompt: 'Already bought Christmas gifts',
    proofType: 'photo',
  },

  // 25th prompt included in the deck for Shuffle mode
  {
    id: 'touch-snow',
    prompt: 'Will touch snow during the Christmas season',
    proofType: 'text',
  },
];

export function buildBoard(shuffled = false): BingoSquareData[] {
  const pool = [...ALL_PROMPTS];
  if (shuffled) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }

  const chosen = pool.slice(0, 24);
  const squares: BingoSquareData[] = [];
  let promptCursor = 0;

  for (let i = 0; i < 25; i++) {
    if (i === 12) {
      squares.push({
        id: 'free-space',
        index: 12,
        prompt: 'FREE SPACE',
        proofType: 'text',
        isFreeSpace: true,
      });
    } else {
      const def = chosen[promptCursor++];
      squares.push({
        id: def.id,
        index: i,
        prompt: def.prompt,
        proofType: def.proofType,
      });
    }
  }

  return squares;
}
