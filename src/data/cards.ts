import type { Card } from '../types';

export const CHANCE_CARDS: Card[] = [
  { id: 1, type: 'chance', text: 'Advance to Go (Collect $200)', action: 'MOVE_TO', position: 0 },
  { id: 2, type: 'chance', text: 'Advance to Illinois Avenue', action: 'MOVE_TO', position: 24 },
  { id: 3, type: 'chance', text: 'Advance to St. Charles Place', action: 'MOVE_TO', position: 11 },
  { id: 4, type: 'chance', text: 'Advance token to nearest Utility', action: 'MOVE_TO_UTILITY' },
  { id: 5, type: 'chance', text: 'Advance token to nearest Railroad', action: 'MOVE_TO_RAILROAD' },
  { id: 6, type: 'chance', text: 'Advance token to nearest Railroad', action: 'MOVE_TO_RAILROAD' },
  { id: 7, type: 'chance', text: 'Bank pays you dividend of $50', action: 'COLLECT', value: 50 },
  { id: 8, type: 'chance', text: 'Get Out of Jail Free', action: 'GET_OUT_JAIL_FREE' },
  { id: 9, type: 'chance', text: 'Go Back 3 Spaces', action: 'MOVE_BACK', value: 3 },
  { id: 10, type: 'chance', text: 'Go to Jail', action: 'GO_TO_JAIL' },
  { id: 11, type: 'chance', text: 'Make general repairs: $25 per house, $100 per hotel', action: 'REPAIRS', value: 25 },
  { id: 12, type: 'chance', text: 'Pay poor tax of $15', action: 'PAY', value: 15 },
  { id: 13, type: 'chance', text: 'Take a trip to Reading Railroad', action: 'MOVE_TO', position: 5 },
  { id: 14, type: 'chance', text: 'Take a walk on the Boardwalk', action: 'MOVE_TO', position: 39 },
  { id: 15, type: 'chance', text: 'You have been elected Chairman of the Board. Pay each player $50', action: 'PAY_PLAYERS', value: 50 },
  { id: 16, type: 'chance', text: 'Your building loan matures. Collect $150', action: 'COLLECT', value: 150 },
];

export const COMMUNITY_CHEST_CARDS: Card[] = [
  { id: 17, type: 'community', text: 'Advance to Go (Collect $200)', action: 'MOVE_TO', position: 0 },
  { id: 18, type: 'community', text: 'Bank error in your favor. Collect $200', action: 'COLLECT', value: 200 },
  { id: 19, type: 'community', text: 'Doctor\'s fees. Pay $50', action: 'PAY', value: 50 },
  { id: 20, type: 'community', text: 'From sale of stock you get $50', action: 'COLLECT', value: 50 },
  { id: 21, type: 'community', text: 'Get Out of Jail Free', action: 'GET_OUT_JAIL_FREE' },
  { id: 22, type: 'community', text: 'Go to Jail', action: 'GO_TO_JAIL' },
  { id: 23, type: 'community', text: 'Grand Opera Night. Collect $50 from every player', action: 'COLLECT_FROM_PLAYERS', value: 50 },
  { id: 24, type: 'community', text: 'Holiday Fund matures. Receive $100', action: 'COLLECT', value: 100 },
  { id: 25, type: 'community', text: 'Income tax refund. Collect $20', action: 'COLLECT', value: 20 },
  { id: 26, type: 'community', text: 'It is your birthday. Collect $10 from each player', action: 'COLLECT_FROM_PLAYERS', value: 10 },
  { id: 27, type: 'community', text: 'Life insurance matures. Collect $100', action: 'COLLECT', value: 100 },
  { id: 28, type: 'community', text: 'Hospital fees. Pay $100', action: 'PAY', value: 100 },
  { id: 29, type: 'community', text: 'School fees. Pay $150', action: 'PAY', value: 150 },
  { id: 30, type: 'community', text: 'Receive $25 consultancy fee', action: 'COLLECT', value: 25 },
  { id: 31, type: 'community', text: 'You are assessed for street repairs: $40 per house, $115 per hotel', action: 'REPAIRS', value: 40 },
  { id: 32, type: 'community', text: 'You have won second prize in a beauty contest. Collect $10', action: 'COLLECT', value: 10 },
];
