
import React, { useMemo } from 'react';
import { Player } from '../types';
import { WINNING_POSITION, CIRCLE_CELLS } from '../constants';
import PlayerToken from './PlayerToken';

interface BoardProps {
  player: Player;
  snakes: Map<number, number>;
  ladders: Map<number, number>;
}

const BOARD_DIMENSION = 1000;
const CENTER = BOARD_DIMENSION / 2;
const RADII = [
    BOARD_DIMENSION * 0.46,
    BOARD_DIMENSION * 0.37,
    BOARD_DIMENSION * 0.28,
    BOARD_DIMENSION * 0.19,
];
const CELL_RADIUS = BOARD_DIMENSION * 0.013;

const getPositionCoordinates = (position: number): { x: number; y: number } => {
  if (position === 0) {
      return { x: CENTER - RADII[0] - 60, y: CENTER };
  }
  if (position > WINNING_POSITION) return { x: 0, y: 0 };
  
  const angleOffset = -Math.PI / 2;

  let cumulativeCells = 0;
  for (let i = 0; i < CIRCLE_CELLS.length; i++) {
    const circleStart = cumulativeCells + 1;
    const circleEnd = cumulativeCells + CIRCLE_CELLS[i];

    if (position >= circleStart && position <= circleEnd) {
      const radius = RADII[i];
      const positionInCircle = position - cumulativeCells;
      const cellsInCircle = CIRCLE_CELLS[i];
      const direction = i % 2 === 0 ? 1 : -1; // Alternate direction per circle

      const angle = angleOffset + direction * ((positionInCircle - 1) / cellsInCircle) * 2 * Math.PI;
      const x = CENTER + radius * Math.cos(angle);
      const y = CENTER + radius * Math.sin(angle);
      return { x, y };
    }
    cumulativeCells += CIRCLE_CELLS[i];
  }
  
  return { x: 0, y: 0 }; // Should not be reached
};

const Board: React.FC<BoardProps> = ({ player, snakes, ladders }) => {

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
  }, [ladders, snakes]);

  const connections = useMemo(() => {
    const allConnections = [];

    for (const [start, end] of ladders.entries()) {
      const startPos = getPositionCoordinates(start);
      const endPos = getPositionCoordinates(end);
      const controlX = (startPos.x + endPos.x) / 2 + (endPos.y - startPos.y) * 0.15;
      const controlY = (startPos.y + endPos.y) / 2 - (endPos.x - startPos.x) * 0.15;

      allConnections.push(
        <path
          key={`ladder-${start}`}
          d={`M ${startPos.x} ${startPos.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`}
          className="stroke-green-500 fill-none"
          strokeWidth="6"
          strokeDasharray="12 8"
          markerEnd="url(#arrow-green)"
        />
      );
    }
    for (const [start, end] of snakes.entries()) {
      const startPos = getPositionCoordinates(start);
      const endPos = getPositionCoordinates(end);
      const controlX = (startPos.x + endPos.x) / 2 + (startPos.y - endPos.y) * 0.4;
      const controlY = (startPos.y + endPos.y) / 2 - (startPos.x - endPos.x) * 0.4;

      allConnections.push(
        <path
          key={`snake-${start}`}
          d={`M ${startPos.x} ${startPos.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`}
          className="stroke-red-500 fill-none"
          strokeWidth="6"
           markerEnd="url(#arrow-red)"
        />
      );
    }
    return allConnections;
  }, [ladders, snakes]);

  const playerPosition = getPositionCoordinates(player.position);

  return (
    <div className="relative w-full h-full">
      <svg viewBox={`0 0 ${BOARD_DIMENSION} ${BOARD_DIMENSION}`} className="w-full h-full">
        <defs>
            <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="rgb(34 197 94)" />
            </marker>
             <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="rgb(239 68 68)" />
            </marker>
        </defs>
        
        {RADII.map((radius, index) => (
             <circle key={index} cx={CENTER} cy={CENTER} r={radius + CELL_RADIUS * 1.5} className="fill-slate-800/30" stroke="rgba(100,116,139,0.2)" strokeWidth="2"/>
        ))}
         <circle cx={CENTER} cy={CENTER} r={RADII[RADII.length - 1] - CELL_RADIUS * 1.5} className="fill-slate-800/60" />
        
        {cells}
        {connections}
      </svg>
      <PlayerToken player={player} position={playerPosition} />
    </div>
  );
};

export default Board;
