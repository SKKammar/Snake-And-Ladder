
import React from 'react';
import { Player } from '../types';

interface PlayerTokenProps {
  player: Player;
  position: { x: number; y: number };
}

const PlayerToken: React.FC<PlayerTokenProps> = ({ player, position }) => {
  const size = '3.5%'; // relative to board size

  return (
    <div
      className={`absolute ${player.color} rounded-full shadow-lg border-2 border-white transition-all duration-700 ease-in-out z-10 flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2`}
      style={{
        width: size,
        height: size,
        left: `${(position.x / 1000) * 100}%`,
        top: `${(position.y / 1000) * 100}%`,
      }}
    >
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
    </div>
  );
};

export default PlayerToken;
