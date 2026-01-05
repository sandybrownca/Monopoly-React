import { useReducer, useEffect, useState } from 'react';
import { MonopolyBoard } from './components/MonopolyBoard';
import { PropertyManagementPanel } from './components/PropertyManagementPanel';
import { CardModal } from './components/CardModal';
import { PropertyPurchaseModal } from './components/PropertyPurchaseModal';
import { createInitialState } from './state/initialState';
import { gameReducer } from './state/gameReducer';
import { PROPERTIES } from './data/properties';

import './App.css';

export default function MonopolyGame() {
  const [playerNames, setPlayerNames] = useState<string[]>(['Bob','Wendy']);
  const [gameStarted, setGameStarted] = useState(false);
  const [state, dispatch] = useReducer(gameReducer, createInitialState(playerNames));
  const [isLoading, setIsLoading] = useState(true);

  const currentPlayer = state.players[state.currentPlayerIndex];
  const currentProperty = PROPERTIES[currentPlayer.position];
  const currentPropertyState = state.properties[currentPlayer.position];

  // Load game state on mount
  useEffect(() => {
    const loadGame = async () => {
      try {
        const savedState = localStorage.getItem('monopoly-game-state');
        if (savedState && savedState.length > 0) {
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

    if (gameStarted) {
      loadGame();
    } else {
      setIsLoading(false);
    }
  }, [gameStarted]);

  // Save game state whenever it changes
  useEffect(() => {
    if (!isLoading && gameStarted) {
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
  }, [state, isLoading, gameStarted]);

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

  const startGame = () => {
    if (playerNames.length >= 2) {
      dispatch({ type: 'START_GAME', 'playerNames': playerNames });
      setGameStarted(true);
    }
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-center mb-6 text-green-800">Monopoly Game Setup</h1>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Player Names</label>
              {[...Array(6)].map((_, i) => (
                <input
                  key={i}
                  type="text"
                  placeholder={`Player ${i + 1}`}
                  value={playerNames[i] || ''}
                  onChange={(e) => {
                    const newNames = [...playerNames];
                    newNames[i] = e.target.value;
                    setPlayerNames(newNames.filter(name => name.trim() !== ''));
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg mb-2"
                />
              ))}
            </div>
            <button
              onClick={startGame}
              disabled={playerNames.length < 2}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition"
            >
              Start Game ({playerNames.length} players)
            </button>
          </div>
        </div>
      </div>
    );
  }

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
      const standardProp = currentProperty as any;
      rentAmount = standardProp.rent[currentPropertyState.houses];
      const colorGroup = state.properties.filter(p => {
        const bp = PROPERTIES.find(prop => prop.id === p.id);
        return bp?.type === 'property' && (bp as any).color === standardProp.color;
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

        {(state.pendingAction === 'BUY_PROPERTY' || state.pendingAction === 'PAY_RENT') && (
          <PropertyPurchaseModal
            property={currentProperty}
            canAfford={canBuyProperty()}
            onBuy={() => dispatch({ type: 'BUY_PROPERTY' })}
            onSkip={() => dispatch({ type: 'DECLINE_PURCHASE' })}
            onClose={() => dispatch({ type: 'DECLINE_PURCHASE' })} pendingAction={''}          />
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
  );
}
