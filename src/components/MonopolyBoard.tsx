import React, { useRef, useEffect } from 'react';
import type { Player, PropertyState, StandardProperty } from '../types';
import { PROPERTIES } from '../data/properties';

interface MonopolyBoardProps {
  players: Player[];
  properties: PropertyState[];
}
/*
export function MonopolyBoard({ players, properties }: MonopolyBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 900;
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
        const standardProp = prop as any;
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

*/

export function MonopolyBoard({ players, properties }: MonopolyBoardProps) {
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
