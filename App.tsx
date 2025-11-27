

import React, { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import Dice from './components/Dice';
import { Player, GameStatus } from './types';
import { WINNING_POSITION, NUM_SNAKES, NUM_LADDERS } from './constants';

const initialPlayer: Player = {
  id: 1,
  position: 0, // Start outside the board
  color: 'bg-yellow-400',
};

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(initialPlayer);
  const [diceValue, setDiceValue] = useState<number>(6);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.NotStarted);
  const [message, setMessage] = useState<string>('Welcome! Roll the dice to start.');
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [snakes, setSnakes] = useState<Map<number, number>>(new Map());
  const [ladders, setLadders] = useState<Map<number, number>>(new Map());

  const generateGameElements = useCallback(() => {
    const occupiedPositions = new Set<number>([1, WINNING_POSITION]);
    const newSnakes = new Map<number, number>();
    const newLadders = new Map<number, number>();
    const minDistance = 15; // Min distance between start and end

    // Generate Snakes
    for (let i = 0; i < NUM_SNAKES; i++) {
        let start, end;
        do {
            start = Math.floor(Math.random() * (WINNING_POSITION - minDistance)) + minDistance;
            end = Math.floor(Math.random() * (start - minDistance)) + 1;
        } while (occupiedPositions.has(start) || occupiedPositions.has(end) || start === end);
        
        occupiedPositions.add(start);
        occupiedPositions.add(end);
        newSnakes.set(start, end);
    }

    // Generate Ladders
    for (let i = 0; i < NUM_LADDERS; i++) {
        let start, end;
        do {
            start = Math.floor(Math.random() * (WINNING_POSITION - minDistance)) + 1;
            end = Math.floor(Math.random() * (WINNING_POSITION - start - minDistance)) + start + minDistance;
        } while (occupiedPositions.has(start) || occupiedPositions.has(end) || start === end);

        occupiedPositions.add(start);
        occupiedPositions.add(end);
        newLadders.set(start, end);
    }

    setSnakes(newSnakes);
    setLadders(newLadders);
  }, []);

  useEffect(() => {
    generateGameElements();
  }, [generateGameElements]);


  const resetGame = useCallback(() => {
    setPlayer(initialPlayer);
    setDiceValue(6);
    setGameStatus(GameStatus.NotStarted);
    setMessage('Welcome! Roll the dice to start.');
    generateGameElements();
  }, [generateGameElements]);

  const handleRollDice = () => {
    if (gameStatus === GameStatus.Finished || isRolling) return;
    setIsRolling(true);
    
    setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceValue(roll);

      if (gameStatus === GameStatus.NotStarted) {
        setGameStatus(GameStatus.InProgress);
      }
      
      let currentPosition = player.position === 0 ? 1 : player.position;
      
      if (player.position === 0 && roll !== 6) {
          setMessage(`You need to roll a 6 to start! You rolled a ${roll}.`);
          setIsRolling(false);
          return;
      }
      if (player.position === 0 && roll === 6) {
          currentPosition = 1;
          setPlayer(prev => ({...prev, position: 1}));
          setMessage(`You rolled a 6 and started the game!`);
          setIsRolling(false);
          return;
      }

      let newPosition = currentPosition + roll;

      if (newPosition > WINNING_POSITION) {
        setMessage(`You rolled a ${roll}. You need exactly ${WINNING_POSITION - currentPosition} to win.`);
        setIsRolling(false);
        return;
      }
      
      setMessage(`You rolled a ${roll}. Moving to ${newPosition}.`);
      setPlayer(prev => ({ ...prev, position: newPosition }));

      // Use a timeout to show the initial move before snake/ladder
      setTimeout(() => {
        // FIX: Fixed a scope issue where `ladderStart` was not accessible.
        // Renamed variables for clarity (e.g., `snakeStart` to `snakeEnd`).
        const snakeEnd = snakes.get(newPosition);
        let ladderEnd: number | undefined;

        if (snakeEnd) {
          setMessage(`Oh no! A snake at ${newPosition}. Sliding down to ${snakeEnd}.`);
          setPlayer(prev => ({ ...prev, position: snakeEnd }));
        } else {
          ladderEnd = ladders.get(newPosition);
          if (ladderEnd) {
            setMessage(`Yay! A ladder at ${newPosition}. Climbing up to ${ladderEnd}.`);
            setPlayer(prev => ({ ...prev, position: ladderEnd }));
          }
        }

        const finalPosition = snakeEnd || ladderEnd || newPosition;
        
        if (finalPosition === WINNING_POSITION) {
          setGameStatus(GameStatus.Finished);
          setMessage(`Congratulations! You've reached the end and won!`);
        }
        setIsRolling(false);

      }, 700);

    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans">
      <header className="text-center mb-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          Circular Snake & Ladder
        </h1>
        <p className="text-slate-400 mt-1">A new twist on a classic game</p>
      </header>
      
      <main className="flex flex-col lg:flex-row items-center justify-center gap-8 w-full max-w-6xl">
        <div className="w-full max-w-[300px] sm:max-w-[400px] md:max-w-[500px] lg:max-w-[600px] aspect-square">
          <Board player={player} snakes={snakes} ladders={ladders}/>
        </div>

        <div className="flex flex-col items-center gap-6 p-6 bg-slate-800/50 rounded-2xl shadow-lg border border-slate-700 w-full max-w-sm">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-slate-200">Game Status</h2>
            <p className="mt-2 text-lg h-20 text-yellow-300 flex items-center justify-center text-center px-2">{message}</p>
          </div>

          <Dice value={diceValue} isRolling={isRolling} />

          <div className="w-full flex flex-col gap-3">
            <button
              onClick={handleRollDice}
              disabled={isRolling || gameStatus === GameStatus.Finished}
              className="w-full px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {isRolling ? 'Rolling...' : (gameStatus === GameStatus.NotStarted ? 'Roll to Start' : 'Roll Dice')}
            </button>
            