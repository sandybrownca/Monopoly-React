import type { GameState, Card } from '../types';
import { PROPERTIES } from '../data/properties';
import { sendToJail, findNearestRailroad, findNearestUtility } from '../utils/helpers';

export function executeCardAction(state: GameState, card: Card): GameState {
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
