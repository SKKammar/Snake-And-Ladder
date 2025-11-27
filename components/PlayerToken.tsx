

import React from 'react';
import { Player } from '../types';
import { PLAYER_TOKEN_SIZES } from '../constants';

interface PlayerTokenProps {
  player: Player;
  position: { x: number; y: number };
  isAnimating: boolean;
  circleIndex: number;
}

const PlayerToken: React.FC<PlayerTokenProps> = ({ player, position, isAnimating, circleIndex }) => {
  const size = PLAYER_TOKEN_SIZES[circleIndex] ?? PLAYER_TOKEN_SIZES[0];

  return (
    <div
      className={`absolute ${player.color} rounded-full shadow-lg border-2 border-white transition-all duration-700 ease-in-out z-10 flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 ${isAnimating ? 'opacity-0' : 'opacity-100'}`}
      style={{
        width: size,
        height: size,
        left: `${(position.x / 1000) * 100}%`,
        top: `${(position.y / 1000) * 100}%`,
      }}
    >
        <span className={`animate-player-bounce absolute inline-flex h-full w-full rounded-full ${player.color} opacity-75`}></span>
    </div>
  );
};

export default PlayerToken;