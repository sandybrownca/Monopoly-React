import React from 'react';
import type { Card, GameAction } from '../types';

interface CardModalProps {
  card: Card;
  onExecute: () => void;
}

export function CardModal({ card, onExecute }: CardModalProps) {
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
