export type PropertyType = 'corner' | 'property' | 'community' | 'chance' | 'tax' | 'railroad' | 'utility';
export type PropertyColor = 'brown' | 'lightblue' | 'pink' | 'orange' | 'red' | 'yellow' | 'green' | 'darkblue';

export interface BaseProperty {
  id: number;
  name: string;
  type: PropertyType;
  position: number;
}

export interface StandardProperty extends BaseProperty {
  type: 'property';
  color: PropertyColor;
  price: number;
  rent: number[];
}

export interface RailroadProperty extends BaseProperty {
  type: 'railroad';
  price: number;
}

export interface UtilityProperty extends BaseProperty {
  type: 'utility';
  price: number;
}

export interface TaxProperty extends BaseProperty {
  type: 'tax';
  tax: number;
}

export interface CornerProperty extends BaseProperty {
  type: 'corner';
}

export interface ChanceProperty extends BaseProperty {
  type: 'chance';
}

export interface CommunityProperty extends BaseProperty {
  type: 'community';
}

export type Property = StandardProperty | RailroadProperty | UtilityProperty | TaxProperty | CornerProperty | ChanceProperty | CommunityProperty;

export interface Player {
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

export interface PropertyState {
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

export interface DiceRoll {
  dice1: number;
  dice2: number;
  total: number;
  isDoubles: boolean;
}

export type PendingAction = 'PAY_RENT' | 'BUY_PROPERTY' | 'PAY_TAX' | 'DRAW_CARD' | null;

export interface Card {
  id: number;
  type: 'chance' | 'community';
  text: string;
  action: string;
  value?: number;
  position?: number;
}

export interface GameState {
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

export type GameAction =
  | { type: 'ROLL_DICE' }
  | { type: 'PAY_RENT' }
  | { type: 'PAY_TAX' }
  | { type: 'END_TURN' }
  | { type: 'BUY_PROPERTY' }
  | { type: 'DECLINE_PURCHASE' }
  | { type: 'START_GAME'; playerNames: string[] }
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
