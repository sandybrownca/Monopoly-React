import React, { useReducer, useContext, createContext, useEffect, useRef } from 'react';

import "./App.css";

// ============================================================================
// FILE: types.ts
// ============================================================================

type PropertyType = 'corner' | 'property' | 'community' | 'chance' | 'tax' | 'railroad' | 'utility';
type PropertyColor = 'brown' | 'lightblue' | 'pink' | 'orange' | 'red' | 'yellow' | 'green' | 'darkblue';

interface BaseProperty {
  id: number;
  name: string;
  type: PropertyType;
  position: number;
}

interface StandardProperty extends BaseProperty {
  type: 'property';
  color: PropertyColor;
  price: number;
  rent: number[];
}

interface RailroadProperty extends BaseProperty {
  type: 'railroad';
  price: number;
}

interface UtilityProperty extends BaseProperty {
  type: 'utility';
  price: number;
}

interface TaxProperty extends BaseProperty {
  type: 'tax';
  tax: number;
}

interface CornerProperty extends BaseProperty {
  type: 'corner';
}

interface ChanceProperty extends BaseProperty {
  type: 'chance';
}

interface CommunityProperty extends BaseProperty {
  type: 'community';
}

type Property = StandardProperty | RailroadProperty | UtilityProperty | TaxProperty | CornerProperty | ChanceProperty | CommunityProperty;

interface Player {
  id: number;
  name: string;
  money: number;
  position: number;
  color: string;
  properties: number[];
  inJail: boolean;
  jailTurns: number;
  getOutOfJailCards: number;
}

interface PropertyState {
  id: number;
  name: string;
  type: PropertyType;
  position: number;
  ownerId: number | null;
  houses: number;
  mortgaged: boolean;
  color?: PropertyColor;
  price?: number;
  rent?: number[];
  tax?: number;
}

interface DiceRoll {
  dice1: number;
  dice2: number;
  total: number;
  isDoubles: boolean;
}

type PendingAction = 'PAY_RENT' | 'BUY_PROPERTY' | 'PAY_TAX' | 'DRAW_CARD' | null;

interface Card {
  id: number;
  type: 'chance' | 'community';
  text: string;
  action: string;
  value?: number;
  position?: number;
}

interface GameState {
  players: Player[];
  currentPlayerIndex: number;
  properties: PropertyState[];
  gameLog: string[];
  diceRoll: DiceRoll | null;
  pendingAction: PendingAction;
  selectedProperty: number | null;
  doublesCount: number;
  chanceCards: Card[];
  communityCards: Card[];
  drawnCard: Card | null;
}

type GameAction =
  | { type: 'ROLL_DICE' }
  | { type: 'PAY_RENT' }
  | { type: 'PAY_TAX' }
  | { type: 'END_TURN' }
  | { type: 'BUY_PROPERTY' }
  | { type: 'DECLINE_PURCHASE' }
  | { type: 'SELECT_PROPERTY'; propertyId: number }
  | { type: 'CLOSE_PROPERTY_PANEL' }
  | { type: 'MORTGAGE_PROPERTY'; propertyId: number }
  | { type: 'UNMORTGAGE_PROPERTY'; propertyId: number }
  | { type: 'BUILD_HOUSE'; propertyId: number }
  | { type: 'SELL_HOUSE'; propertyId: number }
  | { type: 'PAY_JAIL_BAIL' }
  | { type: 'USE_JAIL_CARD' }
  | { type: 'DRAW_CARD'; cardType: 'chance' | 'community' }
  | { type: 'EXECUTE_CARD' };

// ============================================================================
// FILE: data/properties.ts
// ============================================================================

const PROPERTIES: Property[] = [
  { id: 0, name: 'GO', type: 'corner', position: 0 },
  { id: 1, name: 'Mediterranean Avenue', type: 'property', color: 'brown', price: 60, rent: [2, 10, 30, 90, 160, 250], position: 1 },
  { id: 2, name: 'Community Chest', type: 'community', position: 2 },
  { id: 3, name: 'Baltic Avenue', type: 'property', color: 'brown', price: 60, rent: [4, 20, 60, 180, 320, 450], position: 3 },
  { id: 4, name: 'Income Tax', type: 'tax', tax: 200, position: 4 },
  { id: 5, name: 'Reading Railroad', type: 'railroad', price: 200, position: 5 },
  { id: 6, name: 'Oriental Avenue', type: 'property', color: 'lightblue', price: 100, rent: [6, 30, 90, 270, 400, 550], position: 6 },
  { id: 7, name: 'Chance', type: 'chance', position: 7 },
  { id: 8, name: 'Vermont Avenue', type: 'property', color: 'lightblue', price: 100, rent: [6, 30, 90, 270, 400, 550], position: 8 },
  { id: 9, name: 'Connecticut Avenue', type: 'property', color: 'lightblue', price: 120, rent: [8, 40, 100, 300, 450, 600], position: 9 },
  { id: 10, name: 'Jail', type: 'corner', position: 10 },
  { id: 11, name: 'St. Charles Place', type: 'property', color: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], position: 11 },
  { id: 12, name: 'Electric Company', type: 'utility', price: 150, position: 12 },
  { id: 13, name: 'States Avenue', type: 'property', color: 'pink', price: 140, rent: [10, 50, 150, 450, 625, 750], position: 13 },
  { id: 14, name: 'Virginia Avenue', type: 'property', color: 'pink', price: 160, rent: [12, 60, 180, 500, 700, 900], position: 14 },
  { id: 15, name: 'Pennsylvania Railroad', type: 'railroad', price: 200, position: 15 },
  { id: 16, name: 'St. James Place', type: 'property', color: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], position: 16 },
  { id: 17, name: 'Community Chest', type: 'community', position: 17 },
  { id: 18, name: 'Tennessee Avenue', type: 'property', color: 'orange', price: 180, rent: [14, 70, 200, 550, 750, 950], position: 18 },
  { id: 19, name: 'New York Avenue', type: 'property', color: 'orange', price: 200, rent: [16, 80, 220, 600, 800, 1000], position: 19 },
  { id: 20, name: 'Free Parking', type: 'corner', position: 20 },
  { id: 21, name: 'Kentucky Avenue', type: 'property', color: 'red', price: 220, rent: [18, 90, 250, 700, 875, 1050], position: 21 },
  { id: 22, name: 'Chance', type: 'chance', position: 22 },
  { id: 23, name: 'Indiana Avenue', type: 'property', color: 'red', price: 220, rent: [18, 90, 250, 700, 875, 1050], position: 23 },
  { id: 24, name: 'Illinois Avenue', type: 'property', color: 'red', price: 240, rent: [20, 100, 300, 750, 925, 1100], position: 24 },
  { id: 25, name: 'B&O Railroad', type: 'railroad', price: 200, position: 25 },
  { id: 26, name: 'Atlantic Avenue', type: 'property', color: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], position: 26 },
  { id: 27, name: 'Ventnor Avenue', type: 'property', color: 'yellow', price: 260, rent: [22, 110, 330, 800, 975, 1150], position: 27 },
  { id: 28, name: 'Water Works', type: 'utility', price: 150, position: 28 },
  { id: 29, name: 'Marvin Gardens', type: 'property', color: 'yellow', price: 280, rent: [24, 120, 360, 850, 1025, 1200], position: 29 },
  { id: 30, name: 'Go To Jail', type: 'corner', position: 30 },
  { id: 31, name: 'Pacific Avenue', type: 'property', color: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], position: 31 },
  { id: 32, name: 'North Carolina Avenue', type: 'property', color: 'green', price: 300, rent: [26, 130, 390, 900, 1100, 1275], position: 32 },
  { id: 33, name: 'Community Chest', type: 'community', position: 33 },
  { id: 34, name: 'Pennsylvania Avenue', type: 'property', color: 'green', price: 320, rent: [28, 150, 450, 1000, 1200, 1400], position: 34 },
  { id: 35, name: 'Short Line Railroad', type: 'railroad', price: 200, position: 35 },
  { id: 36, name: 'Chance', type: 'chance', position: 36 },
  { id: 37, name: 'Park Place', type: 'property', color: 'darkblue', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], position: 37 },
  { id: 38, name: 'Luxury Tax', type: 'tax', tax: 100, position: 38 },
  { id: 39, name: 'Boardwalk', type: 'property', color: 'darkblue', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], position: 39 },
];

// ============================================================================
// FILE: data/cards.ts
// ============================================================================

const CHANCE_CARDS: Card[] = [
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

const COMMUNITY_CHEST_CARDS: Card[] = [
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

// ============================================================================
// FILE: utils/helpers.ts
// ============================================================================

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function getHousePrice(color: PropertyColor): number {
  const prices: Record<PropertyColor, number> = {
    brown: 50,
    lightblue: 50,
    pink: 100,
    orange: 100,
    red: 150,
    yellow: 150,
    green: 200,
    darkblue: 200,
  };
  return prices[color] || 0;
}

function sendToJail(player: Player): Player {
  return {
    ...player,
    position: 10,
    inJail: true,
    jailTurns: 0,
  };
}

function findNearestRailroad(position: number): number {
  const railroads = [5, 15, 25, 35];
  for (const rr of railroads) {
    if (rr > position) return rr;
  }
  return railroads[0];
}

function findNearestUtility(position: number): number {
  const utilities = [12, 28];
  for (const util of utilities) {
    if (util > position) return util;
  }
  return utilities[0];
}

// ============================================================================
// FILE: state/cardActions.ts
// ============================================================================

function executeCardAction(state: GameState, card: Card): GameState {
  const currentPlayer = state.players[state.currentPlayerIndex];
  let newState = { ...state };
  let logMessage = '';
  let autoEndTurn = true; // Flag to check if turn should auto-end
  
  switch (card.action) {
    case 'MOVE_TO':
      if (card.position !== undefined) {
        const passedGo = card.position < currentPlayer.position || card.position === 0;
        newState.players = state.players.map((p, idx) =>
          idx === state.currentPlayerIndex
            ? { ...p, position: card.position!, money: passedGo ? p.money + 200 : p.money }
            : p
        );
        logMessage = `${currentPlayer.name} moved to ${PROPERTIES[card.position].name}${passedGo ? ' (Collected $200)' : ''}`;
        
        const property = newState.properties[card.position];
        const landedProp = PROPERTIES[card.position];
        if (property.ownerId !== null && property.ownerId !== currentPlayer.id && !property.mortgaged) {
          newState.pendingAction = 'PAY_RENT';
          autoEndTurn = false;
        } else if (property.ownerId === null && (landedProp.type === 'property' || landedProp.type === 'railroad' || landedProp.type === 'utility')) {
          newState.pendingAction = 'BUY_PROPERTY';
          autoEndTurn = false;
        } else if (landedProp.type === 'tax') {
          newState.pendingAction = 'PAY_TAX';
          autoEndTurn = false;
        }
      }
      break;
      
    case 'MOVE_TO_RAILROAD':
      const nearestRailroad = findNearestRailroad(currentPlayer.position);
      const passedGoRR = nearestRailroad < currentPlayer.position;
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, position: nearestRailroad, money: passedGoRR ? p.money + 200 : p.money }
          : p
      );
      logMessage = `${currentPlayer.name} moved to ${PROPERTIES[nearestRailroad].name}`;
      
      const rrProperty = newState.properties[nearestRailroad];
      if (rrProperty.ownerId !== null && rrProperty.ownerId !== currentPlayer.id) {
        newState.pendingAction = 'PAY_RENT';
        autoEndTurn = false;
      }
      break;
      
    case 'MOVE_TO_UTILITY':
      const nearestUtility = findNearestUtility(currentPlayer.position);
      const passedGoUtil = nearestUtility < currentPlayer.position;
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, position: nearestUtility, money: passedGoUtil ? p.money + 200 : p.money }
          : p
      );
      logMessage = `${currentPlayer.name} moved to ${PROPERTIES[nearestUtility].name}`;
      
      const utilProperty = newState.properties[nearestUtility];
      if (utilProperty.ownerId !== null && utilProperty.ownerId !== currentPlayer.id) {
        newState.pendingAction = 'PAY_RENT';
        autoEndTurn = false;
      }
      break;
      
    case 'MOVE_BACK':
      const newPos = (currentPlayer.position - (card.value || 0) + 40) % 40;
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, position: newPos }
          : p
      );
      logMessage = `${currentPlayer.name} moved back ${card.value} spaces to ${PROPERTIES[newPos].name}`;
      
      const backProperty = newState.properties[newPos];
      const backProp = PROPERTIES[newPos];
      if (backProperty.ownerId !== null && backProperty.ownerId !== currentPlayer.id && !backProperty.mortgaged) {
        newState.pendingAction = 'PAY_RENT';
        autoEndTurn = false;
      } else if (backProperty.ownerId === null && (backProp.type === 'property' || backProp.type === 'railroad' || backProp.type === 'utility')) {
        newState.pendingAction = 'BUY_PROPERTY';
        autoEndTurn = false;
      } else if (backProp.type === 'tax') {
        newState.pendingAction = 'PAY_TAX';
        autoEndTurn = false;
      }
      break;
      
    case 'COLLECT':
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money + (card.value || 0) }
          : p
      );
      logMessage = `${currentPlayer.name} collected ${card.value}`;
      break;
      
    case 'PAY':
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money - (card.value || 0) }
          : p
      );
      logMessage = `${currentPlayer.name} paid ${card.value}`;
      break;
      
    case 'COLLECT_FROM_PLAYERS':
      const collectAmount = (card.value || 0) * (state.players.length - 1);
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money + collectAmount }
          : { ...p, money: p.money - (card.value || 0) }
      );
      logMessage = `${currentPlayer.name} collected ${card.value} from each player`;
      break;
      
    case 'PAY_PLAYERS':
      const payAmount = (card.value || 0) * (state.players.length - 1);
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money - payAmount }
          : { ...p, money: p.money + (card.value || 0) }
      );
      logMessage = `${currentPlayer.name} paid ${card.value} to each player`;
      break;
      
    case 'REPAIRS':
      const houses = state.properties.filter(p => p.ownerId === currentPlayer.id).reduce((sum, p) => sum + Math.min(p.houses, 4), 0);
      const hotels = state.properties.filter(p => p.ownerId === currentPlayer.id && p.houses === 5).length;
      const repairCost = houses * (card.value || 0) + hotels * (card.type === 'chance' ? 100 : 115);
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money - repairCost }
          : p
      );
      logMessage = `${currentPlayer.name} paid ${repairCost} for repairs (${houses} houses, ${hotels} hotels)`;
      break;
      
    case 'GO_TO_JAIL':
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? sendToJail(p)
          : p
      );
      logMessage = `${currentPlayer.name} went to jail!`;
      break;
      
    case 'GET_OUT_JAIL_FREE':
      newState.players = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, getOutOfJailCards: p.getOutOfJailCards + 1 }
          : p
      );
      logMessage = `${currentPlayer.name} received a Get Out of Jail Free card`;
      break;
  }
  
  newState.gameLog = [logMessage, ...newState.gameLog].slice(0, 15);
  newState.drawnCard = null;
  
  // Auto-end turn if no pending action
  if (autoEndTurn) {
    const currentPlayerData = newState.players[newState.currentPlayerIndex];
    
    // Check if player rolled doubles and should get another turn
    if (newState.diceRoll?.isDoubles && !currentPlayerData.inJail && newState.doublesCount < 3) {
      newState.diceRoll = null;
      newState.gameLog = [`${currentPlayerData.name} rolled doubles and gets another turn!`, ...newState.gameLog].slice(0, 15);
    } else {
      // End turn normally
      const nextPlayerIndex = (newState.currentPlayerIndex + 1) % newState.players.length;
      newState.currentPlayerIndex = nextPlayerIndex;
      newState.diceRoll = null;
      newState.doublesCount = 0;
      newState.gameLog = [`${newState.players[nextPlayerIndex].name}'s turn`, ...newState.gameLog].slice(0, 15);
    }
  }
  
  return newState;
}

// ============================================================================
// FILE: state/initialState.ts
// ============================================================================

const initialState: GameState = {
  players: [
    { id: 1, name: 'Player 1', money: 1500, position: 0, color: '#FF0000', properties: [], inJail: false, jailTurns: 0, getOutOfJailCards: 0 },
    { id: 2, name: 'Player 2', money: 1500, position: 0, color: '#0000FF', properties: [], inJail: false, jailTurns: 0, getOutOfJailCards: 0 },
  ],
  currentPlayerIndex: 0,
  properties: PROPERTIES.map(prop => ({
    ...prop,
    ownerId: null,
    houses: 0,
    mortgaged: false,
  })),
  gameLog: ['Game Started! Player 1\'s turn.'],
  diceRoll: null,
  pendingAction: null,
  selectedProperty: null,
  doublesCount: 0,
  chanceCards: shuffleArray(CHANCE_CARDS),
  communityCards: shuffleArray(COMMUNITY_CHEST_CARDS),
  drawnCard: null,
};

// ============================================================================
// FILE: state/gameReducer.ts
// ============================================================================

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'ROLL_DICE': {
      const dice1 = Math.floor(Math.random() * 6) + 1;
      const dice2 = Math.floor(Math.random() * 6) + 1;
      const total = dice1 + dice2;
      const isDoubles = dice1 === dice2;
      
      const currentPlayer = state.players[state.currentPlayerIndex];
      
      if (currentPlayer.inJail) {
        const updatedJailTurns = currentPlayer.jailTurns + 1;
        
        if (isDoubles) {
          const newPosition = (10 + total) % 40;
          const updatedPlayers = state.players.map((p, idx) =>
            idx === state.currentPlayerIndex
              ? { ...p, position: newPosition, inJail: false, jailTurns: 0 }
              : p
          );
          
          const property = state.properties[newPosition];
          const landedProperty = PROPERTIES[newPosition];
          let pendingAction: PendingAction = null;
          
          if (landedProperty.type === 'chance' || landedProperty.type === 'community') {
            pendingAction = 'DRAW_CARD';
          } else if (property.ownerId !== null && property.ownerId !== currentPlayer.id && !property.mortgaged) {
            pendingAction = 'PAY_RENT';
          } else if (property.ownerId === null && (landedProperty.type === 'property' || landedProperty.type === 'railroad' || landedProperty.type === 'utility')) {
            pendingAction = 'BUY_PROPERTY';
          } else if (landedProperty.type === 'tax') {
            pendingAction = 'PAY_TAX';
          }
          
          return {
            ...state,
            players: updatedPlayers,
            diceRoll: { dice1, dice2, total, isDoubles },
            gameLog: [`${currentPlayer.name} rolled doubles (${dice1},${dice2})! Got out of jail and moved to ${landedProperty.name}`, ...state.gameLog].slice(0, 15),
            pendingAction,
            doublesCount: 0,
          };
        } else if (updatedJailTurns >= 3) {
          const updatedPlayers = state.players.map((p, idx) =>
            idx === state.currentPlayerIndex
              ? { ...p, money: p.money - 50, inJail: false, jailTurns: 0 }
              : p
          );
          
          const newPosition = (10 + total) % 40;
          const finalPlayers = updatedPlayers.map((p, idx) =>
            idx === state.currentPlayerIndex
              ? { ...p, position: newPosition }
              : p
          );
          
          const property = state.properties[newPosition];
          const landedProperty = PROPERTIES[newPosition];
          let pendingAction: PendingAction = null;
          
          if (landedProperty.type === 'chance' || landedProperty.type === 'community') {
            pendingAction = 'DRAW_CARD';
          } else if (property.ownerId !== null && property.ownerId !== currentPlayer.id && !property.mortgaged) {
            pendingAction = 'PAY_RENT';
          } else if (property.ownerId === null && (landedProperty.type === 'property' || landedProperty.type === 'railroad' || landedProperty.type === 'utility')) {
            pendingAction = 'BUY_PROPERTY';
          } else if (landedProperty.type === 'tax') {
            pendingAction = 'PAY_TAX';
          }
          
          return {
            ...state,
            players: finalPlayers,
            diceRoll: { dice1, dice2, total, isDoubles },
            gameLog: [`${currentPlayer.name} was forced to pay $50 after 3 turns in jail. Rolled ${dice1}+${dice2}=${total} and moved to ${landedProperty.name}`, ...state.gameLog].slice(0, 15),
            pendingAction,
            doublesCount: 0,
          };
        } else {
          const updatedPlayers = state.players.map((p, idx) =>
            idx === state.currentPlayerIndex
              ? { ...p, jailTurns: updatedJailTurns }
              : p
          );
          
          return {
            ...state,
            players: updatedPlayers,
            diceRoll: { dice1, dice2, total, isDoubles },
            gameLog: [`${currentPlayer.name} rolled ${dice1}+${dice2}=${total}. Didn't roll doubles. Still in jail (turn ${updatedJailTurns}/3)`, ...state.gameLog].slice(0, 15),
            pendingAction: null,
            doublesCount: 0,
          };
        }
      }
      
      const newDoublesCount = isDoubles ? state.doublesCount + 1 : 0;
      
      if (newDoublesCount === 3) {
        const updatedPlayers = state.players.map((p, idx) =>
          idx === state.currentPlayerIndex
            ? sendToJail(p)
            : p
        );
        
        return {
          ...state,
          players: updatedPlayers,
          diceRoll: { dice1, dice2, total, isDoubles },
          gameLog: [`${currentPlayer.name} rolled three doubles in a row! Go to Jail!`, ...state.gameLog].slice(0, 15),
          pendingAction: null,
          doublesCount: 0,
        };
      }
      
      const newPosition = (currentPlayer.position + total) % 40;
      const passedGo = newPosition < currentPlayer.position;
      
      if (newPosition === 30) {
        const updatedPlayers = state.players.map((p, idx) =>
          idx === state.currentPlayerIndex
            ? { ...sendToJail(p), money: p.money }
            : p
        );
        
        return {
          ...state,
          players: updatedPlayers,
          diceRoll: { dice1, dice2, total, isDoubles },
          gameLog: [`${currentPlayer.name} landed on Go to Jail!`, ...state.gameLog].slice(0, 15),
          pendingAction: null,
          doublesCount: 0,
        };
      }
      
      const updatedPlayers = state.players.map((p, idx) => 
        idx === state.currentPlayerIndex 
          ? { ...p, position: newPosition, money: passedGo ? p.money + 200 : p.money }
          : p
      );
      
      const property = state.properties[newPosition];
      const landedProperty = PROPERTIES[newPosition];
      let logMessage = `${currentPlayer.name} rolled ${dice1} + ${dice2} = ${total}${isDoubles ? ' (DOUBLES!)' : ''}. Landed on ${landedProperty.name}${passedGo ? ' (Passed GO, collected $200)' : ''}`;
      
      let pendingAction: PendingAction = null;
      if (landedProperty.type === 'chance' || landedProperty.type === 'community') {
        pendingAction = 'DRAW_CARD';
      } else if (property.ownerId !== null && property.ownerId !== currentPlayer.id && !property.mortgaged) {
        pendingAction = 'PAY_RENT';
        const owner = updatedPlayers.find(p => p.id === property.ownerId);
        logMessage += `. Must pay rent to ${owner?.name}`;
      } else if (property.ownerId === null && (landedProperty.type === 'property' || landedProperty.type === 'railroad' || landedProperty.type === 'utility')) {
        pendingAction = 'BUY_PROPERTY';
      } else if (landedProperty.type === 'tax') {
        pendingAction = 'PAY_TAX';
      }
      
      return {
        ...state,
        players: updatedPlayers,
        diceRoll: { dice1, dice2, total, isDoubles },
        gameLog: [logMessage, ...state.gameLog].slice(0, 15),
        pendingAction,
        doublesCount: newDoublesCount,
      };
    }
    
    case 'DRAW_CARD': {
      const currentPlayer = state.players[state.currentPlayerIndex];
      const landedProperty = PROPERTIES[currentPlayer.position];
      
      if (landedProperty.type === 'chance') {
        const card = state.chanceCards[0];
        const remainingCards = state.chanceCards.slice(1);
        const newDeck = card.action === 'GET_OUT_JAIL_FREE' ? remainingCards : [...remainingCards, card];
        
        return {
          ...state,
          chanceCards: newDeck,
          drawnCard: card,
          gameLog: [`${currentPlayer.name} drew a Chance card: "${card.text}"`, ...state.gameLog].slice(0, 15),
        };
      } else {
        const card = state.communityCards[0];
        const remainingCards = state.communityCards.slice(1);
        const newDeck = card.action === 'GET_OUT_JAIL_FREE' ? remainingCards : [...remainingCards, card];
        
        return {
          ...state,
          communityCards: newDeck,
          drawnCard: card,
          gameLog: [`${currentPlayer.name} drew a Community Chest card: "${card.text}"`, ...state.gameLog].slice(0, 15),
        };
      }
    }
    
    case 'EXECUTE_CARD': {
      if (!state.drawnCard) return state;
      return executeCardAction(state, state.drawnCard);
    }
    
    case 'PAY_JAIL_BAIL': {
      const currentPlayer = state.players[state.currentPlayerIndex];
      
      if (!currentPlayer.inJail || currentPlayer.money < 50) return state;
      
      const updatedPlayers = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money - 50, inJail: false, jailTurns: 0 }
          : p
      );
      
      return {
        ...state,
        players: updatedPlayers,
        gameLog: [`${currentPlayer.name} paid $50 bail and got out of jail`, ...state.gameLog].slice(0, 15),
      };
    }
    
    case 'USE_JAIL_CARD': {
      const currentPlayer = state.players[state.currentPlayerIndex];
      
      if (!currentPlayer.inJail || currentPlayer.getOutOfJailCards <= 0) return state;
      
      const updatedPlayers = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, getOutOfJailCards: p.getOutOfJailCards - 1, inJail: false, jailTurns: 0 }
          : p
      );
      
      return {
        ...state,
        players: updatedPlayers,
        gameLog: [`${currentPlayer.name} used a Get Out of Jail Free card`, ...state.gameLog].slice(0, 15),
      };
    }
    
    case 'PAY_TAX': {
      const currentPlayer = state.players[state.currentPlayerIndex];
      const taxProperty = PROPERTIES[currentPlayer.position];
      
      if (taxProperty.type !== 'tax') return state;
      
      const taxAmount = taxProperty.tax;
      const updatedPlayers = state.players.map((p, idx) =>
        idx === state.currentPlayerIndex
          ? { ...p, money: p.money - taxAmount }
          : p
      );
      
      return {
        ...state,
        players: updatedPlayers,
        pendingAction: null,
        gameLog: [`${currentPlayer.name} paid $${taxAmount} in ${taxProperty.name}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'PAY_RENT': {
      const payer = state.players[state.currentPlayerIndex];
      const propertyAtPosition = state.properties[payer.position];
      const owner = state.players.find(p => p.id === propertyAtPosition.ownerId);
      
      if (!owner) return state;
      
      let rentAmount = 0;
      const baseProperty = PROPERTIES[payer.position];
      
      if (baseProperty.type === 'property') {
        rentAmount = baseProperty.rent[propertyAtPosition.houses];
        
        const colorGroup = state.properties.filter(p => 
          PROPERTIES.find(bp => bp.id === p.id)?.type === 'property' &&
          (PROPERTIES.find(bp => bp.id === p.id) as StandardProperty)?.color === baseProperty.color
        );
        const ownsMonopoly = colorGroup.every(p => p.ownerId === propertyAtPosition.ownerId);
        
        if (ownsMonopoly && propertyAtPosition.houses === 0) {
          rentAmount *= 2;
        }
      } else if (baseProperty.type === 'railroad') {
        const railroadsOwned = state.properties.filter(p => 
          p.ownerId === propertyAtPosition.ownerId && 
          PROPERTIES.find(bp => bp.id === p.id)?.type === 'railroad'
        ).length;
        rentAmount = 25 * Math.pow(2, railroadsOwned - 1);
      } else if (baseProperty.type === 'utility') {
        const utilitiesOwned = state.properties.filter(p => 
          p.ownerId === propertyAtPosition.ownerId && 
          PROPERTIES.find(bp => bp.id === p.id)?.type === 'utility'
        ).length;
        rentAmount = (state.diceRoll?.total || 0) * (utilitiesOwned === 2 ? 10 : 4);
      }
      
      const updatedPlayersAfterRent = state.players.map(p => {
        if (p.id === payer.id) return { ...p, money: p.money - rentAmount };
        if (p.id === owner.id) return { ...p, money: p.money + rentAmount };
        return p;
      });
      
      return {
        ...state,
        players: updatedPlayersAfterRent,
        pendingAction: null,
        gameLog: [`${payer.name} paid $${rentAmount} rent to ${owner.name}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'END_TURN': {
      const nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
      const currentPlayer = state.players[state.currentPlayerIndex];
      
      if (state.diceRoll?.isDoubles && !currentPlayer.inJail && state.doublesCount < 3) {
        return {
          ...state,
          diceRoll: null,
          pendingAction: null,
          gameLog: [`${currentPlayer.name} rolled doubles and gets another turn!`, ...state.gameLog].slice(0, 15),
        };
      }
      
      return {
        ...state,
        currentPlayerIndex: nextPlayerIndex,
        diceRoll: null,
        pendingAction: null,
        doublesCount: 0,
        gameLog: [`${state.players[nextPlayerIndex].name}'s turn`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'BUY_PROPERTY': {
      const buyer = state.players[state.currentPlayerIndex];
      const propertyToBuy = PROPERTIES[buyer.position];
      
      if (propertyToBuy.type === 'property' || propertyToBuy.type === 'railroad' || propertyToBuy.type === 'utility') {
        const updatedPlayersWithPurchase = state.players.map((p, idx) => 
          idx === state.currentPlayerIndex 
            ? { ...p, money: p.money - propertyToBuy.price, properties: [...p.properties, propertyToBuy.id] }
            : p
        );
        
        const updatedPropertiesWithOwner = state.properties.map(p =>
          p.id === propertyToBuy.id ? { ...p, ownerId: buyer.id } : p
        );
        
        return {
          ...state,
          players: updatedPlayersWithPurchase,
          properties: updatedPropertiesWithOwner,
          pendingAction: null,
          gameLog: [`${buyer.name} bought ${propertyToBuy.name} for $${propertyToBuy.price}`, ...state.gameLog].slice(0, 15),
        };
      }
      return state;
    }
      
    case 'DECLINE_PURCHASE': {
      const currentPlayerData = state.players[state.currentPlayerIndex];
      
      // Check if player rolled doubles and should get another turn
      if (state.diceRoll?.isDoubles && !currentPlayerData.inJail && state.doublesCount < 3) {
        return {
          ...state,
          diceRoll: null,
          pendingAction: null,
          gameLog: [`${currentPlayerData.name} declined to buy ${PROPERTIES[currentPlayerData.position].name}`, `${currentPlayerData.name} rolled doubles and gets another turn!`, ...state.gameLog].slice(0, 15),
        };
      }
      
      // End turn normally
      const nextPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
      return {
        ...state,
        currentPlayerIndex: nextPlayerIndex,
        diceRoll: null,
        pendingAction: null,
        doublesCount: 0,
        gameLog: [`${currentPlayerData.name} declined to buy ${PROPERTIES[currentPlayerData.position].name}`, `${state.players[nextPlayerIndex].name}'s turn`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'SELECT_PROPERTY':
      return {
        ...state,
        selectedProperty: action.propertyId,
      };
      
    case 'CLOSE_PROPERTY_PANEL':
      return {
        ...state,
        selectedProperty: null,
      };
      
    case 'MORTGAGE_PROPERTY': {
      const mortgageProperty = state.properties.find(p => p.id === action.propertyId);
      const mortgageBaseProperty = PROPERTIES.find(p => p.id === action.propertyId);
      
      if (!mortgageProperty || !mortgageBaseProperty || 
          (mortgageBaseProperty.type !== 'property' && mortgageBaseProperty.type !== 'railroad' && mortgageBaseProperty.type !== 'utility')) {
        return state;
      }
      
      const mortgageValue = Math.floor(mortgageBaseProperty.price / 2);
      
      return {
        ...state,
        properties: state.properties.map(p =>
          p.id === action.propertyId ? { ...p, mortgaged: true } : p
        ),
        players: state.players.map(p =>
          p.id === mortgageProperty.ownerId ? { ...p, money: p.money + mortgageValue } : p
        ),
        gameLog: [`${state.players.find(p => p.id === mortgageProperty.ownerId)?.name} mortgaged ${mortgageBaseProperty.name} for $${mortgageValue}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'UNMORTGAGE_PROPERTY': {
      const unmortgageProperty = state.properties.find(p => p.id === action.propertyId);
      const unmortgageBaseProperty = PROPERTIES.find(p => p.id === action.propertyId);
      
      if (!unmortgageProperty || !unmortgageBaseProperty ||
          (unmortgageBaseProperty.type !== 'property' && unmortgageBaseProperty.type !== 'railroad' && unmortgageBaseProperty.type !== 'utility')) {
        return state;
      }
      
      const unmortgageValue = Math.floor(unmortgageBaseProperty.price / 2 * 1.1);
      
      return {
        ...state,
        properties: state.properties.map(p =>
          p.id === action.propertyId ? { ...p, mortgaged: false } : p
        ),
        players: state.players.map(p =>
          p.id === unmortgageProperty.ownerId ? { ...p, money: p.money - unmortgageValue } : p
        ),
        gameLog: [`${state.players.find(p => p.id === unmortgageProperty.ownerId)?.name} unmortgaged ${unmortgageBaseProperty.name} for $${unmortgageValue}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'BUILD_HOUSE': {
      const buildProperty = state.properties.find(p => p.id === action.propertyId);
      const buildBaseProperty = PROPERTIES.find(p => p.id === action.propertyId);
      
      if (!buildProperty || !buildBaseProperty || buildBaseProperty.type !== 'property') {
        return state;
      }
      
      const housePrice = getHousePrice(buildBaseProperty.color);
      
      return {
        ...state,
        properties: state.properties.map(p =>
          p.id === action.propertyId ? { ...p, houses: p.houses + 1 } : p
        ),
        players: state.players.map(p =>
          p.id === buildProperty.ownerId ? { ...p, money: p.money - housePrice } : p
        ),
        gameLog: [`${state.players.find(p => p.id === buildProperty.ownerId)?.name} built a ${buildProperty.houses === 4 ? 'hotel' : 'house'} on ${buildBaseProperty.name} for $${housePrice}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    case 'SELL_HOUSE': {
      const sellProperty = state.properties.find(p => p.id === action.propertyId);
      const sellBaseProperty = PROPERTIES.find(p => p.id === action.propertyId);
      
      if (!sellProperty || !sellBaseProperty || sellBaseProperty.type !== 'property') {
        return state;
      }
      
      const sellPrice = Math.floor(getHousePrice(sellBaseProperty.color) / 2);
      
      return {
        ...state,
        properties: state.properties.map(p =>
          p.id === action.propertyId ? { ...p, houses: p.houses - 1 } : p
        ),
        players: state.players.map(p =>
          p.id === sellProperty.ownerId ? { ...p, money: p.money + sellPrice } : p
        ),
        gameLog: [`${state.players.find(p => p.id === sellProperty.ownerId)?.name} sold a ${sellProperty.houses === 5 ? 'hotel' : 'house'} from ${sellBaseProperty.name} for $${sellPrice}`, ...state.gameLog].slice(0, 15),
      };
    }
      
    default:
      return state;
  }
}

// ============================================================================
// FILE: components/PropertyManagementPanel.tsx
// ============================================================================

const GameContext = createContext<{ state: GameState; dispatch: React.Dispatch<GameAction> } | null>(null);

function PropertyManagementPanel({ state, dispatch, playerId }: { state: GameState; dispatch: React.Dispatch<GameAction>; playerId: number }) {
  const player = state.players.find(p => p.id === playerId);
  const ownedProperties = state.properties.filter(p => p.ownerId === playerId);
  
  if (!player) return null;
  
  const getPropertyDetails = (propertyState: PropertyState) => {
    const baseProperty = PROPERTIES.find(p => p.id === propertyState.id);
    return { ...propertyState, ...baseProperty };
  };
  
  const groupPropertiesByColor = () => {
    const groups: Record<string, PropertyState[]> = {};
    ownedProperties.forEach(prop => {
      const details = getPropertyDetails(prop);
      if (details.type === 'property' && details.color) {
        if (!groups[details.color]) groups[details.color] = [];
        groups[details.color].push(prop);
      } else if (details.type === 'railroad') {
        if (!groups['railroads']) groups['railroads'] = [];
        groups['railroads'].push(prop);
      } else if (details.type === 'utility') {
        if (!groups['utilities']) groups['utilities'] = [];
        groups['utilities'].push(prop);
      }
    });
    return groups;
  };
  
  const hasMonopoly = (color: PropertyColor) => {
    const allColorProperties = PROPERTIES.filter(p => p.type === 'property' && (p as StandardProperty).color === color);
    const ownedColorProperties = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as StandardProperty).color === color;
    });
    return allColorProperties.length === ownedColorProperties.length;
  };
  
  const canBuildHouse = (property: PropertyState) => {
    const details = getPropertyDetails(property);
    if (details.type !== 'property' || !details.color) return false;
    if (property.mortgaged) return false;
    if (property.houses >= 5) return false;
    if (!hasMonopoly(details.color)) return false;
    
    const colorGroup = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as StandardProperty).color === details.color;
    });
    const anyMortgaged = colorGroup.some(p => p.mortgaged);
    if (anyMortgaged) return false;
    
    const minHouses = Math.min(...colorGroup.map(p => p.houses));
    if (property.houses > minHouses) return false;
    
    const housePrice = getHousePrice(details.color);
    return player.money >= housePrice;
  };
  
  const canSellHouse = (property: PropertyState) => {
    if (property.houses <= 0) return false;
    if (property.mortgaged) return false;
    
    const details = getPropertyDetails(property);
    if (details.type !== 'property' || !details.color) return false;
    
    const colorGroup = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as StandardProperty).color === details.color;
    });
    
    const maxHouses = Math.max(...colorGroup.map(p => p.houses));
    return property.houses >= maxHouses;
  };
  
  const canMortgage = (property: PropertyState) => {
    return !property.mortgaged && property.houses === 0;
  };
  
  const canUnmortgage = (property: PropertyState) => {
    if (!property.mortgaged) return false;
    const details = getPropertyDetails(property);
    if (details.type !== 'property' && details.type !== 'railroad' && details.type !== 'utility') return false;
    const unmortgageValue = Math.floor((details.price || 0) / 2 * 1.1);
    return player.money >= unmortgageValue;
  };
  
  const groups = groupPropertiesByColor();
  
  return (
    <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 max-h-[600px] overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
        <h3 className="text-xl sm:text-2xl font-bold">{player.name}'s Properties</h3>
        <div className="text-left sm:text-right">
          <p className="text-sm text-gray-600">Total Properties</p>
          <p className="text-xl sm:text-2xl font-bold text-green-600">{ownedProperties.length}</p>
        </div>
      </div>
      
      {ownedProperties.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No properties owned yet</p>
      ) : (
        <div className="space-y-4">
          {Object.entries(groups).map(([colorKey, properties]) => {
            const isMonopoly = colorKey !== 'railroads' && colorKey !== 'utilities' && hasMonopoly(colorKey as PropertyColor);
            
            return (
              <div key={colorKey} className="border-2 rounded-lg p-4" style={{ borderColor: colorKey === 'railroads' || colorKey === 'utilities' ? '#666' : colorKey }}>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-bold text-lg capitalize flex items-center gap-2">
                    {colorKey === 'railroads' ? '🚂 Railroads' : colorKey === 'utilities' ? '💡 Utilities' : `${colorKey} Properties`}
                    {isMonopoly && <span className="text-sm bg-yellow-400 text-yellow-900 px-2 py-1 rounded">MONOPOLY</span>}
                  </h4>
                  <span className="text-sm text-gray-600">{properties.length} owned</span>
                </div>
                
                <div className="space-y-3">
                  {properties.map(prop => {
                    const details = getPropertyDetails(prop);
                    return (
                      <div key={prop.id} className={`border rounded-lg p-2 sm:p-3 ${prop.mortgaged ? 'bg-gray-100' : 'bg-white'}`}>
                        <div className="flex flex-col sm:flex-row justify-between items-start mb-2 gap-2">
                          <div className="flex-1">
                            <p className="font-bold text-sm sm:text-base">{details.name}</p>
                            <p className="text-xs sm:text-sm text-gray-600">Value: ${details.price || 0}</p>
                            {prop.mortgaged && <p className="text-xs sm:text-sm text-red-600 font-bold">MORTGAGED</p>}
                          </div>
                          {details.type === 'property' && (
                            <div className="text-left sm:text-right">
                              <p className="text-xs sm:text-sm text-gray-600">Houses: {prop.houses < 5 ? prop.houses : 0}</p>
                              {prop.houses === 5 && <p className="text-xs sm:text-sm font-bold text-yellow-600">🏨 HOTEL</p>}
                            </div>
                          )}
                        </div>
                        
                        {details.type === 'property' && details.rent && details.color && (
                          <div className="text-xs text-gray-600 mb-2">
                            <p>Rent: ${details.rent[prop.houses]}</p>
                            <p>House Cost: ${getHousePrice(details.color)}</p>
                          </div>
                        )}
                        
                        <div className="flex gap-1 sm:gap-2 flex-wrap mt-2">
                          {canBuildHouse(prop) && details.type === 'property' && details.color && (
                            <button
                              onClick={() => dispatch({ type: 'BUILD_HOUSE', propertyId: prop.id })}
                              className="bg-green-500 hover:bg-green-600 text-white text-xs px-2 sm:px-3 py-1 rounded flex-1 min-w-[120px]"
                            >
                              Build {prop.houses === 4 ? 'Hotel' : 'House'} (${getHousePrice(details.color)})
                            </button>
                          )}
                          
                          {canSellHouse(prop) && details.type === 'property' && details.color && (
                            <button
                              onClick={() => dispatch({ type: 'SELL_HOUSE', propertyId: prop.id })}
                              className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-2 sm:px-3 py-1 rounded flex-1 min-w-[120px]"
                            >
                              Sell {prop.houses === 5 ? 'Hotel' : 'House'} (${Math.floor(getHousePrice(details.color) / 2)})
                            </button>
                          )}
                          
                          {canMortgage(prop) && (
                            <button
                              onClick={() => dispatch({ type: 'MORTGAGE_PROPERTY', propertyId: prop.id })}
                              className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 sm:px-3 py-1 rounded flex-1 min-w-[100px]"
                            >
                              Mortgage (${Math.floor((details.price || 0) / 2)})
                            </button>
                          )}
                          
                          {canUnmortgage(prop) && (
                            <button
                              onClick={() => dispatch({ type: 'UNMORTGAGE_PROPERTY', propertyId: prop.id })}
                              className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-2 sm:px-3 py-1 rounded flex-1 min-w-[100px]"
                            >
                              Unmortgage (${Math.floor((details.price || 0) / 2 * 1.1)})
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// FILE: components/MonopolyBoard.tsx
// ============================================================================

function MonopolyBoard({ players, properties }: { players: Player[]; properties: PropertyState[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Make canvas responsive - use container width but maintain aspect ratio
    const container = canvas.parentElement;
    const maxSize = Math.min(container?.clientWidth || 900, 900);
    const size = maxSize;
    canvas.width = size;
    canvas.height = size;

    const spaceSize = size / 11;
    
    ctx.fillStyle = '#E8F5E9';
    ctx.fillRect(0, 0, size, size);
    
    ctx.fillStyle = '#C8E6C9';
    ctx.fillRect(spaceSize, spaceSize, spaceSize * 9, spaceSize * 9);
    ctx.strokeStyle = '#388E3C';
    ctx.lineWidth = 2;
    ctx.strokeRect(spaceSize, spaceSize, spaceSize * 9, spaceSize * 9);
    
    ctx.fillStyle = '#2E7D32';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('MONOPOLY', size / 2, size / 2 - 20);
    ctx.font = '18px Arial';
    ctx.fillText('TypeScript Edition', size / 2, size / 2 + 20);
    
    PROPERTIES.forEach((prop, idx) => {
      const { x, y, width, height } = getSpaceCoordinates(idx, spaceSize);
      
      const propertyState = properties.find(p => p.id === prop.id);
      const isOwned = propertyState?.ownerId !== null;
      const owner = isOwned ? players.find(p => p.id === propertyState?.ownerId) : null;
      
      ctx.fillStyle = isOwned ? (propertyState?.mortgaged ? '#999' : '#FFFFFF') : '#FFFFFF';
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = isOwned && owner ? owner.color : '#333';
      ctx.lineWidth = isOwned ? 3 : 2;
      ctx.strokeRect(x, y, width, height);
      
      if (prop.type === 'property') {
        const standardProp = prop as StandardProperty;
        ctx.fillStyle = standardProp.color;
        const colorBarHeight = 15;
        if (idx >= 0 && idx <= 10) ctx.fillRect(x, y, width, colorBarHeight);
        else if (idx >= 11 && idx <= 19) ctx.fillRect(x, y, colorBarHeight, height);
        else if (idx >= 20 && idx <= 30) ctx.fillRect(x, y + height - colorBarHeight, width, colorBarHeight);
        else ctx.fillRect(x + width - colorBarHeight, y, colorBarHeight, height);
      }
      
      if (isOwned && owner) {
        const indicatorSize = 10;
        ctx.fillStyle = owner.color;
        ctx.fillRect(x + 3, y + 3, indicatorSize, indicatorSize);
      }
      
      if (propertyState && propertyState.houses > 0 && prop.type === 'property') {
        const houseSize = 8;
        const houseColor = propertyState.houses === 5 ? '#FFD700' : '#228B22';
        
        if (propertyState.houses === 5) {
          if (idx >= 0 && idx <= 10 || idx >= 20 && idx <= 30) {
            ctx.fillStyle = houseColor;
            ctx.fillRect(x + width / 2 - houseSize / 2, y + height - 20, houseSize, houseSize);
          } else {
            ctx.fillStyle = houseColor;
            ctx.fillRect(x + 5, y + height / 2 - houseSize / 2, houseSize, houseSize);
          }
        } else {
          for (let h = 0; h < propertyState.houses; h++) {
            ctx.fillStyle = houseColor;
            if (idx >= 0 && idx <= 10 || idx >= 20 && idx <= 30) {
              ctx.fillRect(x + 10 + h * (houseSize + 2), y + height - 20, houseSize, houseSize);
            } else {
              ctx.fillRect(x + 5, y + 10 + h * (houseSize + 2), houseSize, houseSize);
            }
          }
        }
      }
      
      ctx.fillStyle = '#000';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      
      if (idx >= 0 && idx <= 10 || idx >= 20 && idx <= 30) {
        ctx.save();
        ctx.translate(x + width / 2, y + height / 2);
        const words = prop.name.split(' ');
        let yOffset = words.length > 1 ? -8 : 0;
        words.forEach((word, i) => {
          ctx.fillText(word, 0, yOffset + i * 13);
        });
        const price = 'price' in prop ? (prop as any).price : null;
        if (price) {
          ctx.font = 'bold 11px Arial';
          ctx.fillStyle = '#2E7D32';
          ctx.fillText(`${price}`, 0, yOffset + words.length * 13 + 5);
        }
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(x + width / 2, y + height / 2);
        ctx.rotate(idx > 10 && idx < 20 ? -Math.PI / 2 : Math.PI / 2);
        const words = prop.name.split(' ');
        let yOffset = words.length > 1 ? -8 : 0;
        words.forEach((word, i) => {
          ctx.fillText(word, 0, yOffset + i * 13);
        });
        const price = 'price' in prop ? (prop as any).price : null;
        if (price) {
          ctx.font = 'bold 11px Arial';
          ctx.fillStyle = '#2E7D32';
          ctx.fillText(`${price}`, 0, yOffset + words.length * 13 + 5);
        }
        ctx.restore();
      }
    });
    
    players.forEach((player, pIdx) => {
      const prop = PROPERTIES[player.position];
      const { x, y, width, height } = getSpaceCoordinates(prop.position, spaceSize);
      
      const playerSize = 16;
      const offsetX = (pIdx % 2) * 20 - 10;
      const offsetY = Math.floor(pIdx / 2) * 20 - 10;
      
      ctx.fillStyle = player.color;
      ctx.beginPath();
      ctx.arc(x + width / 2 + offsetX, y + height / 2 + offsetY, playerSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      if (player.inJail) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + width / 2 + offsetX - 5, y + height / 2 + offsetY - 8);
        ctx.lineTo(x + width / 2 + offsetX - 5, y + height / 2 + offsetY + 8);
        ctx.moveTo(x + width / 2 + offsetX + 5, y + height / 2 + offsetY - 8);
        ctx.lineTo(x + width / 2 + offsetX + 5, y + height / 2 + offsetY + 8);
        ctx.stroke();
      }
      
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(player.id.toString(), x + width / 2 + offsetX, y + height / 2 + offsetY + 4);
    });
    
  }, [players, properties]);
  
  function getSpaceCoordinates(position: number, spaceSize: number) {
    const cornerSize = spaceSize;
    const regularWidth = spaceSize;
    
    // Bottom right corner (GO)
    if (position === 0) {
      return { x: cornerSize * 10, y: cornerSize * 10, width: cornerSize, height: cornerSize };
    } 
    // Bottom row (1-9): going left from GO
    else if (position >= 1 && position <= 9) {
      return { 
        x: cornerSize * 10 - (regularWidth * position), 
        y: cornerSize * 10, 
        width: regularWidth, 
        height: cornerSize 
      };
    } 
    // Bottom left corner (Jail)
    else if (position === 10) {
      return { x: 0, y: cornerSize * 10, width: cornerSize, height: cornerSize };
    }
    
    // Left side (11-19): going up from Jail
    else if (position >= 11 && position <= 19) {
      return { 
        x: 0, 
        y: cornerSize * 10 - (regularWidth * (position - 10)),
        width: cornerSize, 
        height: regularWidth 
      };
    } 
    // Top left corner (Free Parking)
    else if (position === 20) {
      return { x: 0, y: 0, width: cornerSize, height: cornerSize };
    }
    
    // Top row (21-29): going right from Free Parking
    else if (position >= 21 && position <= 29) {
      return { 
        x: cornerSize + (regularWidth * (position - 21)), 
        y: 0, 
        width: regularWidth, 
        height: cornerSize 
      };
    } 
    // Top right corner (Go to Jail)
    else if (position === 30) {
      return { x: cornerSize * 10, y: 0, width: cornerSize, height: cornerSize };
    }
    
    // Right side (31-39): going down from Go to Jail
    else {
      return { 
        x: cornerSize * 10, 
        y: cornerSize + (regularWidth * (position - 31)),
        width: cornerSize, 
        height: regularWidth 
      };
    }
  }
  
  return <canvas ref={canvasRef} width={900} height={900} className="border-4 border-gray-800 rounded-lg shadow-2xl" />;
}

// ============================================================================
// FILE: components/CardModal.tsx
// ============================================================================

function CardModal({ card, onExecute }: { card: Card; onExecute: () => void }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-2xl p-6 sm:p-8 max-w-md w-full border-4 sm:border-8 ${card.type === 'chance' ? 'border-orange-500' : 'border-blue-500'}`}>
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            {card.type === 'chance' ? '🎲 CHANCE' : '📦 COMMUNITY CHEST'}
          </h2>
          <div className="bg-gray-100 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
            <p className="text-base sm:text-lg font-medium">{card.text}</p>
          </div>
          <button
            onClick={onExecute}
            className={`w-full ${card.type === 'chance' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold py-2 sm:py-3 px-4 sm:px-6 rounded-lg text-base sm:text-lg transition`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// FILE: App.tsx - Main Component
// ============================================================================

export default function MonopolyGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [isLoading, setIsLoading] = React.useState(true);
  const currentPlayer = state.players[state.currentPlayerIndex];
  const currentProperty = PROPERTIES[currentPlayer.position];
  const currentPropertyState = state.properties[currentPlayer.position];
  
  // Load game state on mount
  useEffect(() => {
    const loadGame = async () => {
      try {
        const savedState = localStorage.getItem('monopoly-game-state');
        if (savedState && savedState.length>0) {
          const parsed = JSON.parse(savedState);
          // Restore the saved state
          Object.keys(parsed).forEach(key => {
            if (key !== 'selectedProperty' && key !== 'drawnCard') {
              (state as any)[key] = parsed[key];
            }
          });
        }
      } catch (error) {
        console.log('No saved game found, starting fresh');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadGame();
  }, []);
  
  // Save game state whenever it changes
  useEffect(() => {
    if (!isLoading) {
      const saveGame = async () => {
        try {
          // Don't save UI-only state like selectedProperty and drawnCard
          const stateToSave = {
            players: state.players,
            currentPlayerIndex: state.currentPlayerIndex,
            properties: state.properties,
            gameLog: state.gameLog,
            diceRoll: state.diceRoll,
            pendingAction: state.pendingAction,
            doublesCount: state.doublesCount,
            chanceCards: state.chanceCards,
            communityCards: state.communityCards,
          };
          
          localStorage.setItem('monopoly-game-state', JSON.stringify(stateToSave));
        } catch (error) {
          console.error('Failed to save game:', error);
        }
      };
      
      saveGame();
    }
  }, [state, isLoading]);
  
  const resetGame = async () => {
    if (confirm('Are you sure you want to reset the game? All progress will be lost.')) {
      try {
        localStorage.clear();
        window.location.reload();
      } catch (error) {
        console.error('Failed to reset game:', error);
      }
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
        <div className="text-2xl font-bold text-green-800">Loading game...</div>
      </div>
    );
  }
  
  const canBuyProperty = () => {
    if (!state.diceRoll || state.pendingAction !== 'BUY_PROPERTY') return false;
    if (currentProperty.type !== 'property' && currentProperty.type !== 'railroad' && currentProperty.type !== 'utility') return false;
    return currentPlayer.money >= (currentProperty as any).price;
  };
  
  const getRentAmount = () => {
    if (state.pendingAction !== 'PAY_RENT') return 0;
    
    let rentAmount = 0;
    
    if (currentProperty.type === 'property') {
      const standardProp = currentProperty as StandardProperty;
      rentAmount = standardProp.rent[currentPropertyState.houses];
      const colorGroup = state.properties.filter(p => {
        const bp = PROPERTIES.find(prop => prop.id === p.id);
        return bp?.type === 'property' && (bp as StandardProperty).color === standardProp.color;
      });
      const ownsMonopoly = colorGroup.every(p => p.ownerId === currentPropertyState.ownerId);
      if (ownsMonopoly && currentPropertyState.houses === 0) {
        rentAmount *= 2;
      }
    } else if (currentProperty.type === 'railroad') {
      const railroadsOwned = state.properties.filter(p => 
        p.ownerId === currentPropertyState.ownerId && 
        PROPERTIES.find(bp => bp.id === p.id)?.type === 'railroad'
      ).length;
      rentAmount = 25 * Math.pow(2, railroadsOwned - 1);
    } else if (currentProperty.type === 'utility') {
      const utilitiesOwned = state.properties.filter(p => 
        p.ownerId === currentPropertyState.ownerId && 
        PROPERTIES.find(bp => bp.id === p.id)?.type === 'utility'
      ).length;
      rentAmount = (state.diceRoll?.total || 0) * (utilitiesOwned === 2 ? 10 : 4);
    }
    
    return rentAmount;
  };
  
  const getOwnerName = () => {
    const owner = state.players.find(p => p.id === currentPropertyState.ownerId);
    return owner ? owner.name : '';
  };
  
  const getTaxAmount = () => {
    if (currentProperty.type === 'tax') {
      return currentProperty.tax;
    }
    return 0;
  };
  
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 p-4 sm:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 sm:mb-8 gap-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center text-green-800">Monopoly with Chance & Community Chest!</h1>
            <button
              onClick={resetGame}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition whitespace-nowrap"
            >
              🔄 Reset Game
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 w-full">
              <MonopolyBoard players={state.players} properties={state.properties} />
            </div>
            
            <div className="space-y-4">
              <div className="bg-white rounded-lg shadow-lg p-6 border-4" style={{ borderColor: currentPlayer.color }}>
                <h2 className="text-2xl font-bold mb-4">{currentPlayer.name}'s Turn</h2>
                <div className="space-y-2">
                  <p className="text-lg">Money: <span className="font-bold text-green-600">${currentPlayer.money}</span></p>
                  <p className="text-sm">Position: {currentProperty.name}</p>
                  <p className="text-sm">Properties Owned: {currentPlayer.properties.length}</p>
                  {currentPlayer.inJail && (
                    <div className="mt-3 p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                      <p className="text-red-800 font-bold">🔒 IN JAIL</p>
                      <p className="text-xs text-red-700">Turn {currentPlayer.jailTurns + 1}/3</p>
                      {currentPlayer.getOutOfJailCards > 0 && (
                        <p className="text-xs text-green-700">🎴 {currentPlayer.getOutOfJailCards} Get Out Free card(s)</p>
                      )}
                    </div>
                  )}
                  <button
                    onClick={() => dispatch({ type: 'SELECT_PROPERTY', propertyId: currentPlayer.id })}
                    className="w-full mt-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition"
                  >
                    📋 Manage Properties
                  </button>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Actions</h3>
                {currentPlayer.inJail && !state.diceRoll ? (
                  <div className="space-y-3">
                    <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-3">
                      <p className="text-orange-800 font-bold text-sm mb-2">You are in jail!</p>
                      <p className="text-xs text-orange-700 mb-2">Options to get out:</p>
                      <ul className="text-xs text-orange-700 list-disc ml-4">
                        <li>Roll doubles</li>
                        <li>Pay $50 bail</li>
                        {currentPlayer.getOutOfJailCards > 0 && <li>Use Get Out of Jail Free card</li>}
                        <li>After 3 turns, must pay $50</li>
                      </ul>
                    </div>
                    
                    {currentPlayer.money >= 50 && (
                      <button
                        onClick={() => dispatch({ type: 'PAY_JAIL_BAIL' })}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded-lg transition text-sm"
                      >
                        💰 Pay $50 Bail
                      </button>
                    )}
                    
                    {currentPlayer.getOutOfJailCards > 0 && (
                      <button
                        onClick={() => dispatch({ type: 'USE_JAIL_CARD' })}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition text-sm"
                      >
                        🎴 Use Get Out of Jail Free Card
                      </button>
                    )}
                    
                    <button 
                      onClick={() => dispatch({ type: 'ROLL_DICE' })}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition"
                    >
                      🎲 Roll for Doubles
                    </button>
                  </div>
                ) : !state.diceRoll ? (
                  <button 
                    onClick={() => dispatch({ type: 'ROLL_DICE' })}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition"
                  >
                    🎲 Roll Dice
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold">
                        🎲 {state.diceRoll.dice1} + {state.diceRoll.dice2} = {state.diceRoll.total}
                      </p>
                      {state.diceRoll.isDoubles && !currentPlayer.inJail && (
                        <p className="text-sm text-blue-600 font-bold mt-1">DOUBLES! Roll again!</p>
                      )}
                      {state.doublesCount > 0 && (
                        <p className="text-xs text-gray-600">Doubles count: {state.doublesCount}/3</p>
                      )}
                    </div>
                    
                    {state.pendingAction === 'DRAW_CARD' && (
                      <div className={`${currentProperty.type === 'chance' ? 'bg-orange-50 border-orange-300' : 'bg-blue-50 border-blue-300'} border-2 rounded-lg p-4`}>
                        <p className="font-bold mb-2">{currentProperty.type === 'chance' ? '🎲 Draw Chance Card' : '📦 Draw Community Chest'}</p>
                        <button 
                          onClick={() => dispatch({ type: 'DRAW_CARD', cardType: currentProperty.type as 'chance' | 'community' })}
                          className={`w-full ${currentProperty.type === 'chance' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold py-2 px-4 rounded-lg transition`}
                        >
                          Draw Card
                        </button>
                      </div>
                    )}
                    
                    {state.pendingAction === 'PAY_TAX' && (
                      <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-4">
                        <p className="text-purple-800 font-bold mb-2">💸 Tax Due!</p>
                        <p className="text-sm mb-3">
                          You must pay ${getTaxAmount()} in {currentProperty.name}
                        </p>
                        <button 
                          onClick={() => dispatch({ type: 'PAY_TAX' })}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition"
                        >
                          Pay Tax ${getTaxAmount()}
                        </button>
                      </div>
                    )}
                    
                    {state.pendingAction === 'PAY_RENT' && (
                      <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
                        <p className="text-red-800 font-bold mb-2">⚠️ Rent Due!</p>
                        <p className="text-sm mb-3">
                          You must pay ${getRentAmount()} to {getOwnerName()}
                        </p>
                        <button 
                          onClick={() => dispatch({ type: 'PAY_RENT' })}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition"
                        >
                          Pay Rent ${getRentAmount()}
                        </button>
                      </div>
                    )}
                    
                    {state.pendingAction === 'BUY_PROPERTY' && canBuyProperty() && (
                      <div className="space-y-2">
                        <button 
                          onClick={() => dispatch({ type: 'BUY_PROPERTY' })}
                          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition"
                        >
                          Buy {currentProperty.name} - ${(currentProperty as any).price}
                        </button>
                        <button 
                          onClick={() => dispatch({ type: 'DECLINE_PURCHASE' })}
                          className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition text-sm"
                        >
                          Decline Purchase
                        </button>
                      </div>
                    )}
                    
                    {state.pendingAction === 'BUY_PROPERTY' && !canBuyProperty() && (
                      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                        <p className="text-yellow-800 text-sm mb-3">
                          Cannot afford {currentProperty.name} (${(currentProperty as any).price})
                        </p>
                        <button 
                          onClick={() => dispatch({ type: 'DECLINE_PURCHASE' })}
                          className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition"
                        >
                          Continue (End Turn)
                        </button>
                      </div>
                    )}
                    
                    {!state.pendingAction && (
                      <button 
                        onClick={() => dispatch({ type: 'END_TURN' })}
                        className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition"
                      >
                        End Turn
                      </button>
                    )}
                  </div>
                )}
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6 max-h-64 overflow-y-auto">
                <h3 className="text-xl font-bold mb-4">Game Log</h3>
                <div className="space-y-2">
                  {state.gameLog.map((log, idx) => (
                    <p key={idx} className="text-sm text-gray-700 border-b pb-1">{log}</p>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">All Players</h3>
                {state.players.map(player => (
                  <div key={player.id} className="mb-3 p-3 border-2 rounded" style={{ borderColor: player.color }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold flex items-center gap-2">
                          {player.name}
                          {player.inJail && <span className="text-xs bg-red-500 text-white px-2 py-1 rounded">🔒 JAIL</span>}
                        </p>
                        <p className="text-sm">💰 ${player.money}</p>
                        <p className="text-sm">📍 {PROPERTIES[player.position].name}</p>
                        <p className="text-sm">🏠 {player.properties.length} properties</p>
                        {player.getOutOfJailCards > 0 && (
                          <p className="text-xs text-green-600">🎴 {player.getOutOfJailCards} jail card(s)</p>
                        )}
                      </div>
                      <button
                        onClick={() => dispatch({ type: 'SELECT_PROPERTY', propertyId: player.id })}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs px-2 py-1 rounded"
                      >
                        View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {state.drawnCard && (
            <CardModal card={state.drawnCard} onExecute={() => dispatch({ type: 'EXECUTE_CARD' })} />
          )}
          
          {state.selectedProperty !== null && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center p-4 sm:p-6 border-b">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold">Property Management</h2>
                  <button
                    onClick={() => dispatch({ type: 'CLOSE_PROPERTY_PANEL' })}
                    className="text-gray-500 hover:text-gray-700 text-2xl sm:text-3xl font-bold"
                  >
                    ×
                  </button>
                </div>
                <div className="p-4 sm:p-6 overflow-y-auto">
                  <PropertyManagementPanel state={state} dispatch={dispatch} playerId={state.selectedProperty} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </GameContext.Provider>
  );
}