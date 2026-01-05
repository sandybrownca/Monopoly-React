import type { GameState, GameAction, PendingAction, StandardProperty } from '../types';
import { PROPERTIES } from '../data/properties';
import { sendToJail, getHousePrice } from '../utils/helpers';
import { executeCardAction } from './cardActions';
import { createInitialState } from './initialState';

export function gameReducer(state: GameState, action: GameAction): GameState {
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
          (PROPERTIES.find(bp => bp.id === p.id) as StandardProperty).color === baseProperty.color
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

    case 'START_GAME': {
      return createInitialState(action.playerNames);
    }

    default:
      return state;
  }
}
