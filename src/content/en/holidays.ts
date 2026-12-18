/**
 * Holiday words (core/seasons.ts): mixed into Scrawler pages in a holiday or
 * on a day (seasons have none, to stay quiet), when
 * enough of them fit the player's keys. Lowercase, short and family-friendly;
 * a test checks each is in the bundled pack, so the word filter allows it.
 */
import type { LookId } from '../../core/seasons';

export const HOLIDAY_WORDS: Readonly<Partial<Record<LookId, readonly string[]>>> = {
  newYear: [
    'new', 'year', 'party', 'hat', 'hats', 'confetti', 'cheer', 'clock', 'midnight', 'countdown',
    'ten', 'nine', 'eight', 'seven', 'six', 'five', 'four', 'three', 'two', 'one',
    'zero', 'noon', 'night', 'late', 'stay', 'awake', 'calendar', 'winter', 'month', 'fresh',
    'start', 'begin', 'goal', 'goals', 'plan', 'wish', 'wishes', 'hope', 'dance', 'music',
    'balloon', 'streamer', 'sparkle', 'glitter', 'firework', 'bang', 'pop', 'hooray', 'toast', 'friends',
  ],
  thanksgiving: [
    'pie', 'corn', 'turkey', 'acorn', 'gravy', 'harvest', 'pumpkin', 'apple', 'cider', 'leaf',
    'leaves', 'autumn', 'fall', 'feast', 'family', 'thanks', 'thankful', 'grateful', 'squash', 'yam',
    'rolls', 'bread', 'butter', 'cranberry', 'pecan', 'maple', 'hay', 'barn', 'farm', 'wagon',
    'scarecrow', 'gourd', 'blanket', 'sweater', 'parade', 'napkin', 'plate', 'table', 'oven', 'recipe',
    'potato', 'carrot', 'beans', 'nap', 'football', 'pilgrim', 'stuffing', 'gather', 'share', 'orchard',
  ],
  christmas: [
    'snow', 'gift', 'sleigh', 'elf', 'cocoa', 'mitten', 'star', 'carol', 'bell', 'jingle',
    'merry', 'holly', 'tree', 'wreath', 'candle', 'cookie', 'sled', 'snowman', 'scarf', 'ribbon',
    'present', 'reindeer', 'north', 'pole', 'winter', 'frost', 'icicle', 'chimney', 'stocking', 'angel',
    'candy', 'cane', 'ginger', 'tinsel', 'ornament', 'lights', 'cheer', 'joy', 'jolly', 'elves',
    'toy', 'wrap', 'bow', 'pine', 'fireplace', 'snowflake', 'festive', 'sparkle', 'giving', 'mittens',
  ],
  // The first day of each season (a day look: a few words, no sticker).
  firstSpring: [
    'spring', 'bloom', 'blossom', 'bud', 'buds', 'sprout', 'seed', 'seeds', 'petal', 'petals',
    'tulip', 'daisy', 'rain', 'puddle', 'nest', 'robin', 'bee', 'green', 'grow', 'garden',
  ],
  firstSummer: [
    'summer', 'sun', 'sunny', 'beach', 'sand', 'wave', 'waves', 'shell', 'swim', 'pool',
    'picnic', 'lemonade', 'kite', 'camp', 'ice', 'shade', 'breeze',
  ],
  firstAutumn: [
    'autumn', 'fall', 'leaf', 'leaves', 'acorn', 'apple', 'maple', 'crisp', 'scarf', 'sweater',
    'harvest', 'pumpkin', 'rake', 'orchard', 'squirrel', 'breeze', 'cider',
  ],
  firstWinter: [
    'winter', 'snow', 'frost', 'cold', 'chilly', 'mitten', 'mittens', 'scarf', 'sled', 'icicle',
    'cocoa', 'snowman', 'snowflake', 'boots', 'fireplace', 'blanket', 'ice',
  ],
};
