export interface GameEvent {
  id: number;
  type: 'unwrap' | 'steal';
  player: number;
  gift: string;
  fromPlayer?: number;
}

export interface GiftState {
  name: string;
  holder: number;
  steals: number;
  lastActionStep: number;
}

export interface BoardSnapshot {
  step: number;
  currentEvent: GameEvent | null;
  /** Map of player number (1..42) -> gift name */
  players: Record<number, string>;
  /** Map of gift name -> GiftState */
  gifts: Record<string, GiftState>;
  maxSteals: number;
}

export const TOTAL_PLAYERS = 41;

export const GAME_EVENTS: GameEvent[] = [
  { id: 1, type: 'unwrap', player: 1, gift: 'Screaming Goat' },
  { id: 2, type: 'unwrap', player: 2, gift: 'Tools' },
  { id: 3, type: 'unwrap', player: 3, gift: 'Box of Choc with Tim Hortons' },
  { id: 4, type: 'unwrap', player: 4, gift: 'Holiday Theme Lego' },
  { id: 5, type: 'unwrap', player: 5, gift: 'Detour Mug' },
  { id: 6, type: 'unwrap', player: 6, gift: 'Mini Pong Game' },

  // #7 steals Holiday Theme Lego from #4 -> #4 unwraps Train Lego
  { id: 7, type: 'steal', player: 7, gift: 'Holiday Theme Lego', fromPlayer: 4 },
  { id: 8, type: 'unwrap', player: 4, gift: 'Train Lego' },

  { id: 9, type: 'unwrap', player: 8, gift: 'Mounted Cell Phone Holder for Car' },
  { id: 10, type: 'unwrap', player: 9, gift: 'Socket Set' },

  // #10 steals Holiday Theme Lego from #7 -> #7 steals Train Lego from #4 -> #4 unwraps Air Shooters Game
  { id: 11, type: 'steal', player: 10, gift: 'Holiday Theme Lego', fromPlayer: 7 },
  { id: 12, type: 'steal', player: 7, gift: 'Train Lego', fromPlayer: 4 },
  { id: 13, type: 'unwrap', player: 4, gift: 'Air Shooters Game' },

  // #11 steals Mounted Cell Phone Holder for Car from #8 -> #8 unwraps Skin Care Package
  { id: 14, type: 'steal', player: 11, gift: 'Mounted Cell Phone Holder for Car', fromPlayer: 8 },
  { id: 15, type: 'unwrap', player: 8, gift: 'Skin Care Package' },

  // #12 steals Train Lego from #7 -> #7 steals Holiday Theme Lego from #10 -> #10 unwraps Brazilian Steakhouse Gift Card
  { id: 16, type: 'steal', player: 12, gift: 'Train Lego', fromPlayer: 7 },
  { id: 17, type: 'steal', player: 7, gift: 'Holiday Theme Lego', fromPlayer: 10 },
  { id: 18, type: 'unwrap', player: 10, gift: 'Brazilian Steakhouse Gift Card' },

  { id: 19, type: 'unwrap', player: 13, gift: 'Holiday Puzzle' },
  { id: 20, type: 'unwrap', player: 14, gift: 'Coffee Mug Warmer, Candy Cane' },

  // #15 steals Skin Care Package from #8 -> #8 unwraps Watch
  { id: 21, type: 'steal', player: 15, gift: 'Skin Care Package', fromPlayer: 8 },
  { id: 22, type: 'unwrap', player: 8, gift: 'Watch' },

  // #16 steals Watch from #8 -> #8 unwraps Massage Gun
  { id: 23, type: 'steal', player: 16, gift: 'Watch', fromPlayer: 8 },
  { id: 24, type: 'unwrap', player: 8, gift: 'Massage Gun' },

  // #17 steals Train Lego from #12 -> #12 unwraps Train Lego Two
  { id: 25, type: 'steal', player: 17, gift: 'Train Lego', fromPlayer: 12 },
  { id: 26, type: 'unwrap', player: 12, gift: 'Train Lego Two' },

  // #18 steals Mounted Cell Phone Holder for Car from #11 -> #11 steals Train Lego Two from #12 -> #12 steals Train Lego from #17 -> #17 unwraps Tim Hortons Card
  { id: 27, type: 'steal', player: 18, gift: 'Mounted Cell Phone Holder for Car', fromPlayer: 11 },
  { id: 28, type: 'steal', player: 11, gift: 'Train Lego Two', fromPlayer: 12 },
  { id: 29, type: 'steal', player: 12, gift: 'Train Lego', fromPlayer: 17 },
  { id: 30, type: 'unwrap', player: 17, gift: 'Tim Hortons Card' },

  { id: 31, type: 'unwrap', player: 19, gift: 'Tortilla Blanket' },
  { id: 32, type: 'unwrap', player: 20, gift: 'Minecraft Board Game' },
  { id: 33, type: 'unwrap', player: 21, gift: 'Fancy Hot Sauce' },

  // #22 steals Train Lego from #12 -> #12 steals Train Lego Two from #11 -> #11 unwraps Ice Cube Moulds - Teeth and Dentures
  { id: 34, type: 'steal', player: 22, gift: 'Train Lego', fromPlayer: 12 },
  { id: 35, type: 'steal', player: 12, gift: 'Train Lego Two', fromPlayer: 11 },
  { id: 36, type: 'unwrap', player: 11, gift: 'Ice Cube Moulds - Teeth and Dentures' },

  { id: 37, type: 'unwrap', player: 23, gift: 'Ferrero Rocher and a Big Mug (Naughty)' },

  // #24 steals Mounted Cell Phone Holder for Car from #18 -> #18 steals Train Lego from #22 -> #22 unwraps Creepy Santa Shirt
  { id: 38, type: 'steal', player: 24, gift: 'Mounted Cell Phone Holder for Car', fromPlayer: 18 },
  { id: 39, type: 'steal', player: 18, gift: 'Train Lego', fromPlayer: 22 },
  { id: 40, type: 'unwrap', player: 22, gift: 'Creepy Santa Shirt' },

  { id: 41, type: 'unwrap', player: 25, gift: 'Picture Frame (Bus in Car Wash)' },

  // #26 steals Train Lego Two from #12 -> #12 unwraps Lego Double Decker
  { id: 42, type: 'steal', player: 26, gift: 'Train Lego Two', fromPlayer: 12 },
  { id: 43, type: 'unwrap', player: 12, gift: 'Lego Double Decker' },

  // #27 steals Fancy Hot Sauce from #21 -> #21 unwraps Parmesan Cheese
  { id: 44, type: 'steal', player: 27, gift: 'Fancy Hot Sauce', fromPlayer: 21 },
  { id: 45, type: 'unwrap', player: 21, gift: 'Parmesan Cheese' },

  { id: 46, type: 'unwrap', player: 28, gift: 'Gumball Machine' },

  // #29 steals Holiday Puzzle from #13 -> #13 steals Gumball Machine from #28 -> #28 unwraps Tim Hortons Gift Card 2
  { id: 47, type: 'steal', player: 29, gift: 'Holiday Puzzle', fromPlayer: 13 },
  { id: 48, type: 'steal', player: 13, gift: 'Gumball Machine', fromPlayer: 28 },
  { id: 49, type: 'unwrap', player: 28, gift: 'Tim Hortons Gift Card 2' },

  { id: 50, type: 'unwrap', player: 30, gift: 'Little Snowman Structure' },

  // #31 steals Train Lego from #18 -> #18 steals Fancy Hot Sauce from #27 -> #27 unwraps Fidget Pen Set
  { id: 51, type: 'steal', player: 31, gift: 'Train Lego', fromPlayer: 18 },
  { id: 52, type: 'steal', player: 18, gift: 'Fancy Hot Sauce', fromPlayer: 27 },
  { id: 53, type: 'unwrap', player: 27, gift: 'Fidget Pen Set' },

  // #32 steals Train Lego from #31 -> #31 steals Skin Care Package from #15 -> #15 unwraps Candle
  { id: 54, type: 'steal', player: 32, gift: 'Train Lego', fromPlayer: 31 },
  { id: 55, type: 'steal', player: 31, gift: 'Skin Care Package', fromPlayer: 15 },
  { id: 56, type: 'unwrap', player: 15, gift: 'Candle' },

  // #33 steals Fancy Hot Sauce from #18 -> #18 steals Tools from #2 -> #2 unwraps Light Up Church
  { id: 57, type: 'steal', player: 33, gift: 'Fancy Hot Sauce', fromPlayer: 18 },
  { id: 58, type: 'steal', player: 18, gift: 'Tools', fromPlayer: 2 },
  { id: 59, type: 'unwrap', player: 2, gift: 'Light Up Church' },

  { id: 60, type: 'unwrap', player: 34, gift: 'Candle Lighter' },

  // #35 steals Tools from #18 -> #18 unwraps Cutting Board
  { id: 61, type: 'steal', player: 35, gift: 'Tools', fromPlayer: 18 },
  { id: 62, type: 'unwrap', player: 18, gift: 'Cutting Board' },

  // #36 steals Light Up Church from #2 -> #2 steals Parmesan Cheese from #21 -> #21 unwraps Bluetooth Speaker
  { id: 63, type: 'steal', player: 36, gift: 'Light Up Church', fromPlayer: 2 },
  { id: 64, type: 'steal', player: 2, gift: 'Parmesan Cheese', fromPlayer: 21 },
  { id: 65, type: 'unwrap', player: 21, gift: 'Bluetooth Speaker' },

  { id: 66, type: 'unwrap', player: 37, gift: 'Candle, Gift Boxes, Caramels' },

  // #38 steals Train Lego from #32 -> #32 steals Train Lego Two from #26 -> #26 unwraps Christmas Baking from Kale
  { id: 67, type: 'steal', player: 38, gift: 'Train Lego', fromPlayer: 32 },
  { id: 68, type: 'steal', player: 32, gift: 'Train Lego Two', fromPlayer: 26 },
  { id: 69, type: 'unwrap', player: 26, gift: 'Christmas Baking from Kale' },

  // #39 steals Massage Gun from #8 -> #8 unwraps Salt and Soap/Towels
  { id: 70, type: 'steal', player: 39, gift: 'Massage Gun', fromPlayer: 8 },
  { id: 71, type: 'unwrap', player: 8, gift: 'Salt and Soap/Towels' },

  // #40 steals Parmesan Cheese from #2 -> #2 steals Tools from #35 -> #35 unwraps Ace Coffee Gift Card
  { id: 72, type: 'steal', player: 40, gift: 'Parmesan Cheese', fromPlayer: 2 },
  { id: 73, type: 'steal', player: 2, gift: 'Tools', fromPlayer: 35 },
  { id: 74, type: 'unwrap', player: 35, gift: 'Ace Coffee Gift Card' },

  // #41 steals Mounted Cell Phone Holder for Car from #24 -> #24 steals Train Lego from #38 -> #38 unwraps Power Bank
  { id: 75, type: 'steal', player: 41, gift: 'Mounted Cell Phone Holder for Car', fromPlayer: 24 },
  { id: 76, type: 'steal', player: 24, gift: 'Train Lego', fromPlayer: 38 },
  { id: 77, type: 'unwrap', player: 38, gift: 'Power Bank' },
];

export function computeBoardAtStep(step: number): BoardSnapshot {
  const clamped = Math.max(0, Math.min(step, GAME_EVENTS.length));
  const players: Record<number, string> = {};
  const gifts: Record<string, GiftState> = {};

  for (let i = 0; i < clamped; i++) {
    const ev = GAME_EVENTS[i];
    if (ev.type === 'unwrap') {
      players[ev.player] = ev.gift;
      gifts[ev.gift] = {
        name: ev.gift,
        holder: ev.player,
        steals: 0,
        lastActionStep: i + 1,
      };
    } else if (ev.type === 'steal') {
      if (ev.fromPlayer !== undefined) {
        delete players[ev.fromPlayer];
      }
      players[ev.player] = ev.gift;
      const existing = gifts[ev.gift];
      gifts[ev.gift] = {
        name: ev.gift,
        holder: ev.player,
        steals: (existing?.steals ?? 0) + 1,
        lastActionStep: i + 1,
      };
    }
  }

  let maxSteals = 1;
  for (const g of Object.values(gifts)) {
    if (g.steals > maxSteals) maxSteals = g.steals;
  }

  return {
    step: clamped,
    currentEvent: clamped > 0 ? GAME_EVENTS[clamped - 1] : null,
    players,
    gifts,
    maxSteals,
  };
}
