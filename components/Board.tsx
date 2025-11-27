

import React, { useMemo } from 'react';
import { Player } from '../types';
import { WINNING_POSITION, RADII, CENTER, CELL_RADIUS, BOARD_DIMENSION, PLAYER_TOKEN_SIZES_SVG_RADIUS } from '../constants';
import PlayerToken from './PlayerToken';

interface BoardProps {
  player: Player;
  animationDetails: { path: string; dur: string; } | null;
  connectionColors: Map<number, string>;
  getPositionCoordinates: (position: number) => { x: number; y: number };
  circleIndex: number;
}

const Board: React.FC<BoardProps> = ({ player, animationDetails, connectionColors, getPositionCoordinates, circleIndex }) => {

  const cells = useMemo(() => {
    return Array.from({ length: WINNING_POSITION }, (_, i) => {
      const position = i + 1;
      const { x, y } = getPositionCoordinates(position);
      
      const connectionColor = connectionColors.get(position);
      let color = connectionColor
        ? connectionColor
        : (position % 2 === 0) ? "fill-slate-700" : "fill-slate-600";

      if (position === WINNING_POSITION) color = "fill-yellow-500/80";

      return (
        <g key={position}>
          <circle cx={x} cy={y} r={CELL_RADIUS} className={color} />
          <text
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-white font-bold text-[10px] pointer-events-none"
          >
            {position}
          </text>
        </g>
      );
    });
  }, [connectionColors, getPositionCoordinates]);
  
  const playerPosition = getPositionCoordinates(player.position);
  const animatedTokenRadius = PLAYER_TOKEN_SIZES_SVG_RADIUS[circleIndex] ?? PLAYER_TOKEN_SIZES_SVG_RADIUS[0];

  return (
    <div className="relative w-full h-full">
      <svg viewBox={`0 0 ${BOARD_DIMENSION} ${BOARD_DIMENSION}`} className="w-full h-full">
        <defs>
            <filter id="glow">
                <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        
        {RADII.map((radius, index) => (
             <circle key={index} cx={CENTER} cy={CENTER} r={radius + CELL_RADIUS * 1.5} className="fill-slate-800/30" stroke="rgba(100,116,139,0.2)" strokeWidth="2"/>
        ))}
         <circle cx={CENTER} cy={CENTER} r={RADII[RADII.length - 1] - CELL_RADIUS * 1.5} className="fill-slate-800/60" />

        <g>
          <path d={`M${CENTER},${CENTER - 25} L${CENTER + 15},${CENTER + 20} L${CENTER - 25},${CENTER - 5} L${CENTER + 25},${CENTER - 5} L${CENTER - 15},${CENTER + 20} Z`}
            fill="gold" filter="url(#glow)"/>
          <text x={CENTER} y={CENTER + 50} textAnchor="middle" className="fill-yellow-200 font-black text-2xl tracking-widest">GOAL</text>
        </g>
        
        {cells}

        {animationDetails && (
          <g className="pointer-events-none">
            <circle r={animatedTokenRadius} className={`${player.color.replace('bg-','fill-')} opacity-80 stroke-white stroke-2`}>
              <animateMotion
                dur={animationDetails.dur}
                path={animationDetails.path}
                begin="0s"
                fill="freeze"
              />
            </circle>
          </g>
        )}
      </svg>
      <PlayerToken player={player} position={playerPosition} isAnimating={!!animationDetails} circleIndex={circleIndex} />
    </div>
  );
};

export default Board;