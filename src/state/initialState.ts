import type { GameState } from '../types';
import { PROPERTIES } from '../data/properties';
import { CHANCE_CARDS, COMMUNITY_CHEST_CARDS } from '../data/cards';
import { shuffleArray } from '../utils/helpers';

export const createInitialState = (playerNames: string[]): GameState => {
  
  const players = playerNames.map((name, index) => ({
    id: index,
    name,
    money: 1500,
    position: 0,
    color: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'][index] || '#FF6B6B',
    properties: [],
    inJail: false,
    jailTurns: 0,
    getOutOfJailCards: 0,
  }));

  const properties = PROPERTIES.map(prop => ({
    id: prop.id,
    name: prop.name,
    type: prop.type,
    position: prop.position,
    ownerId: null,
    houses: 0,
    mortgaged: false,
    color: prop.type === 'property' ? prop.color : undefined,
    price: prop.type === 'property' || prop.type === 'railroad' || prop.type === 'utility' ? prop.price : undefined,
    rent: prop.type === 'property' ? prop.rent : undefined,
    tax: prop.type === 'tax' ? prop.tax : undefined,
  }));

  return {
    players,
    currentPlayerIndex: 0,
    properties,
    gameLog: [`${players[0].name}'s turn`],
    diceRoll: null,
    pendingAction: null,
    selectedProperty: null,
    doublesCount: 0,
    chanceCards: shuffleArray([...CHANCE_CARDS]),
    communityCards: shuffleArray([...COMMUNITY_CHEST_CARDS]),
    drawnCard: null,
  };
};
