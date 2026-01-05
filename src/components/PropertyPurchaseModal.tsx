import React from 'react';
import type { Property } from '../types';

interface PropertyPurchaseModalProps {
  property: Property;
  canAfford: boolean;
  pendingAction: string;
  rentAmount?: number;
  onBuy: () => void;
  onSkip: () => void;
  onClose: () => void;
}

export function PropertyPurchaseModal({ property, canAfford, pendingAction, rentAmount, onBuy, onSkip, onClose }: PropertyPurchaseModalProps) {
  const isProperty = property.type === 'property';
  const isRailroad = property.type === 'railroad';
  const isUtility = property.type === 'utility';

  const getColorClass = (color: string) => {
    const colorMap: Record<string, string> = {
      brown: 'bg-amber-800',
      lightblue: 'bg-blue-300',
      pink: 'bg-pink-400',
      orange: 'bg-orange-400',
      red: 'bg-red-500',
      yellow: 'bg-yellow-400',
      green: 'bg-green-500',
      darkblue: 'bg-blue-800',
    };
    return colorMap[color] || 'bg-gray-500';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-xs w-full border-4 border-gray-800 relative overflow-hidden" style={{ fontFamily: 'Arial, sans-serif' }}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl font-bold z-10"
        >
          ×
        </button>

        {/* Color bar for properties - thicker like real Monopoly cards */}
        {isProperty && 'color' in property && (
          <div className={`h-8 w-full ${getColorClass(property.color)} border-2 border-gray-800`}></div>
        )}

        {/* Railroad/Utility header */}
        {isRailroad && (
          <div className="h-8 w-full bg-gray-800 border-2 border-gray-800 flex items-center justify-center">
            <span className="text-white font-bold text-sm">RAILROAD</span>
          </div>
        )}

        {isUtility && (
          <div className="h-8 w-full bg-gray-800 border-2 border-gray-800 flex items-center justify-center">
            <span className="text-white font-bold text-sm">UTILITY</span>
          </div>
        )}

        <div className="p-4">
          {/* Property name - larger and more prominent */}
          <h2 className="text-xl font-bold text-center mb-3 text-gray-800 uppercase tracking-wide">
            {property.name}
          </h2>

          {/* Price - more prominent like real cards */}
          {'price' in property && (
            <div className="text-center mb-4 bg-gray-100 p-2 rounded border">
              <p className="text-lg font-bold text-green-700">
                ${property.price}
              </p>
            </div>
          )}

          {/* Rent information - more compact like real cards */}
          {isProperty && 'rent' in property && (
            <div className="mb-3">
              <h3 className="font-bold text-center mb-2 text-sm">RENT</h3>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="text-right pr-2">Rent</div>
                <div className="text-left pl-2">${property.rent[0]}</div>
                <div className="text-right pr-2">With 1 House</div>
                <div className="text-left pl-2">${property.rent[1]}</div>
                <div className="text-right pr-2">With 2 Houses</div>
                <div className="text-left pl-2">${property.rent[2]}</div>
                <div className="text-right pr-2">With 3 Houses</div>
                <div className="text-left pl-2">${property.rent[3]}</div>
                <div className="text-right pr-2">With 4 Houses</div>
                <div className="text-left pl-2">${property.rent[4]}</div>
                <div className="text-right pr-2 font-bold">With HOTEL</div>
                <div className="text-left pl-2 font-bold">${property.rent[5]}</div>
              </div>
            </div>
          )}

          {/* Railroad rent - compact layout */}
          {isRailroad && (
            <div className="mb-3">
              <h3 className="font-bold text-center mb-2 text-sm">RENT</h3>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="text-right pr-2">Rent</div>
                <div className="text-left pl-2">$25</div>
                <div className="text-right pr-2">If 2 R.R.'s are owned</div>
                <div className="text-left pl-2">$50</div>
                <div className="text-right pr-2">If 3 R.R.'s are owned</div>
                <div className="text-left pl-2">$100</div>
                <div className="text-right pr-2">If 4 R.R.'s are owned</div>
                <div className="text-left pl-2">$200</div>
              </div>
            </div>
          )}

          {/* Utility rent - compact layout */}
          {isUtility && (
            <div className="mb-3">
              <h3 className="font-bold text-center mb-2 text-sm">RENT</h3>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="text-right pr-2">If one "Utility" is owned</div>
                <div className="text-left pl-2">4 times amount shown on dice</div>
                <div className="text-right pr-2">If both "Utilities" are owned</div>
                <div className="text-left pl-2">10 times amount shown on dice</div>
              </div>
            </div>
          )}

          {/* Mortgage value and house costs - compact like real cards */}
          {'price' in property && (
            <div className="mb-3 text-center">
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="text-right pr-2">Mortgage Value</div>
                <div className="text-left pl-2">${Math.floor(property.price / 2)}</div>
                {isProperty && 'color' in property && (
                  <>
                    <div className="text-right pr-2">Houses cost</div>
                    <div className="text-left pl-2">${property.color === 'brown' || property.color === 'lightblue' ? 50 : property.color === 'pink' || property.color === 'orange' ? 100 : property.color === 'red' || property.color === 'yellow' ? 150 : 200} each</div>
                    <div className="text-right pr-2">Hotels cost</div>
                    <div className="text-left pl-2">${property.color === 'brown' || property.color === 'lightblue' ? 50 : property.color === 'pink' || property.color === 'orange' ? 100 : property.color === 'red' || property.color === 'yellow' ? 150 : 200} each (plus 4 houses)</div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-4">
            {pendingAction === 'PAY_RENT' ? (
              <button
                onClick={onBuy}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                Pay Rent ${rentAmount}
              </button>
            ) : (
              <button
                onClick={onBuy}
                disabled={!canAfford}
                className={`flex-1 ${canAfford ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'} text-white font-bold py-3 px-4 rounded-lg transition`}
              >
                Buy Property
              </button>
            )}
            <button
              onClick={onSkip}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              {pendingAction === 'PAY_RENT' ? 'Continue' : 'Skip'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
