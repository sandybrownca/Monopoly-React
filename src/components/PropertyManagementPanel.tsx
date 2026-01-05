import React from 'react';
import type { GameState, GameAction } from '../types';
import { PROPERTIES } from '../data/properties';
import { getHousePrice } from '../utils/helpers';

interface PropertyManagementPanelProps {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  playerId: number;
}

export function PropertyManagementPanel({ state, dispatch, playerId }: PropertyManagementPanelProps) {
  const player = state.players.find(p => p.id === playerId);
  const ownedProperties = state.properties.filter(p => p.ownerId === playerId);

  if (!player) return null;

  const getPropertyDetails = (propertyState: any) => {
    const baseProperty = PROPERTIES.find(p => p.id === propertyState.id);
    return { ...propertyState, ...baseProperty };
  };

  const groupPropertiesByColor = () => {
    const groups: Record<string, any[]> = {};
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

  const hasMonopoly = (color: string) => {
    const allColorProperties = PROPERTIES.filter(p => p.type === 'property' && (p as any).color === color);
    const ownedColorProperties = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as any).color === color;
    });
    return allColorProperties.length === ownedColorProperties.length;
  };

  const canBuildHouse = (property: any) => {
    const details = getPropertyDetails(property);
    if (details.type !== 'property' || !details.color) return false;
    if (property.mortgaged) return false;
    if (property.houses >= 5) return false;
    if (!hasMonopoly(details.color)) return false;

    const colorGroup = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as any).color === details.color;
    });
    const anyMortgaged = colorGroup.some(p => p.mortgaged);
    if (anyMortgaged) return false;

    const minHouses = Math.min(...colorGroup.map(p => p.houses));
    if (property.houses > minHouses) return false;

    const housePrice = getHousePrice(details.color);
    return player.money >= housePrice;
  };

  const canSellHouse = (property: any) => {
    if (property.houses <= 0) return false;
    if (property.mortgaged) return false;

    const details = getPropertyDetails(property);
    if (details.type !== 'property' || !details.color) return false;

    const colorGroup = ownedProperties.filter(p => {
      const base = PROPERTIES.find(bp => bp.id === p.id);
      return base?.type === 'property' && (base as any).color === details.color;
    });

    const maxHouses = Math.max(...colorGroup.map(p => p.houses));
    return property.houses >= maxHouses;
  };

  const canMortgage = (property: any) => {
    return !property.mortgaged && property.houses === 0;
  };

  const canUnmortgage = (property: any) => {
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
            const isMonopoly = colorKey !== 'railroads' && colorKey !== 'utilities' && hasMonopoly(colorKey);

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
