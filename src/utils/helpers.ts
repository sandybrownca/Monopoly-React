import type { PropertyColor, Player } from '../types';

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getHousePrice(color: PropertyColor): number {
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

export function sendToJail(player: Player): Player {
  return {
    ...player,
    position: 10,
    inJail: true,
    jailTurns: 0,
  };
}

export function findNearestRailroad(position: number): number {
  const railroads = [5, 15, 25, 35];
  for (const rr of railroads) {
    if (rr > position) return rr;
  }
  return railroads[0];
}

export function findNearestUtility(position: number): number {
  const utilities = [12, 28];
  for (const util of utilities) {
    if (util > position) return util;
  }
  return utilities[0];
}
