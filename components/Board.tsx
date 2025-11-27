

import React, { useMemo } from 'react';
import { Player } from '../types';
import { WINNING_POSITION, CIRCLE_CELLS, RADII, CENTER, CELL_RADIUS, BOARD_DIMENSION, PLAYER_TOKEN_SIZES_SVG_RADIUS } from '../constants';
import PlayerToken from './PlayerToken';

interface BoardProps {
  player: Player;
  snakes: Map<number, number>;
  ladders: Map<number, number>;
  animationDetails: { path: string; dur: string; } | null;
  connectionPaths: Map<number, string>;
  getPositionCoordinates: (position: number) => { x: number; y: number };
  circleIndex: number;
}

const Board: React.FC<BoardProps> = ({ player, snakes, ladders, animationDetails, connectionPaths, getPositionCoordinates, circleIndex }) => {

  const cells = useMemo(() => {
    return Array.from({ length: WINNING_POSITION }, (_, i) => {
      const position = i + 1;
      const { x, y } = getPositionCoordinates(position);
      const isLadderStart = ladders.has(position);
      const isSnakeStart = snakes.has(position);

      let color = (position % 2 === 0) ? "fill-slate-700" : "fill-slate-600";
      if(isLadderStart) color = "fill-green-500/50";
      if(isSnakeStart) color = "fill-red-500/50";
      if (position === WINNING_POSITION) color = "fill-yellow-500/70";

      return (
        <g key={position}>
          <circle cx={x} cy={y} r={CELL_RADIUS} className={color} />
          <text
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-white font-bold text-[10px]"
          >
            {position}
          </text>
        </g>
      );
    });
  }, [ladders, snakes, getPositionCoordinates]);

  const snakesElements = useMemo(() => {
    return Array.from(connectionPaths.entries()).map(([start, path]) => {
      if (snakes.has(start)) {
        return (
          <path
            key={`snake-${start}`}
            d={path}
            className="stroke-red-500"
            strokeWidth="8"
            fill="none"
            strokeLinecap='round'
            markerEnd="url(#arrow-red)"
          />
        );
      }
      return null;
    });
  }, [connectionPaths, snakes]);

  const laddersElements = useMemo(() => {
    const ladderWidth = CELL_RADIUS * 0.7;
    const numRungs = 6;

    return Array.from(ladders.keys()).map((start) => {
        const end = ladders.get(start)!;
        const startPos = getPositionCoordinates(start);
        const endPos = getPositionCoordinates(end);

        const dx = endPos.x - startPos.x;
        const dy = endPos.y - startPos.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const normDx = dx / len;
        const normDy = dy / len;
        
        const pDx = -normDy;
        const pDy = normDx;

        const rail1_x1 = startPos.x + pDx * ladderWidth;
        const rail1_y1 = startPos.y + pDy * ladderWidth;
        const rail1_x2 = endPos.x + pDx * ladderWidth;
        const rail1_y2 = endPos.y + pDy * ladderWidth;

        const rail2_x1 = startPos.x - pDx * ladderWidth;
        const rail2_y1 = startPos.y - pDy * ladderWidth;
        const rail2_x2 = endPos.x - pDx * ladderWidth;
        const rail2_y2 = endPos.y - pDy * ladderWidth;

        const rungs = [];
        for (let i = 1; i <= numRungs; i++) {
            const step = i / (numRungs + 1);
            const rungCenterX = startPos.x + dx * step;
            const rungCenterY = startPos.y + dy * step;
            
            const rung_x1 = rungCenterX - pDx * ladderWidth;
            const rung_y1 = rungCenterY - pDy * ladderWidth;
            const rung_x2 = rungCenterX + pDx * ladderWidth;
            const rung_y2 = rungCenterY + pDy * ladderWidth;
            rungs.push(<line key={`rung-${start}-${i}`} x1={rung_x1} y1={rung_y1} x2={rung_x2} y2={rung_y2} className="stroke-green-400" strokeWidth="4" />);
        }

        return (
            <g key={`ladder-struct-${start}`}>
                <line x1={rail1_x1} y1={rail1_y1} x2={rail1_x2} y2={rail1_y2} className="stroke-green-600" strokeWidth="5" strokeLinecap="round" />
                <line x1={rail2_x1} y1={rail2_y1} x2={rail2_x2} y2={rail2_y2} className="stroke-green-600" strokeWidth="5" strokeLinecap="round" />
                {rungs}
            </g>
        );
    });
}, [ladders, getPositionCoordinates]);


  const playerPosition = getPositionCoordinates(player.position);
  const animatedTokenRadius = PLAYER_TOKEN_SIZES_SVG_RADIUS[circleIndex] ?? PLAYER_TOKEN_SIZES_SVG_RADIUS[0];

  return (
    <div className="relative w-full h-full">
      <svg viewBox={`0 0 ${BOARD_DIMENSION} ${BOARD_DIMENSION}`} className="w-full h-full">
        <defs>
             <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="rgb(239 68 68)" />
            </marker>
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
        
        {laddersElements}
        {snakesElements}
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
