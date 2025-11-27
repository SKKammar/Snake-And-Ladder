

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Board from './components/Board';
import Dice from './components/Dice';
import { Player, GameStatus } from './types';
import { WINNING_POSITION, NUM_SNAKES, NUM_LADDERS, CIRCLE_CELLS, RADII, CENTER } from './constants';

const initialPlayer: Player = {
  id: 1,
  position: 0, // Start outside the board
  color: 'bg-yellow-400',
};

// Pure function to calculate coordinates, moved here to be shared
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
      const direction = i % 2 === 0 ? 1 : -1;

      // This ensures the circle is fully populated
      const angleStep = (2 * Math.PI) / cellsInCircle;
      const angle = angleOffset + direction * (positionInCircle - 0.5) * angleStep;
      
      const x = CENTER + radius * Math.cos(angle);
      const y = CENTER + radius * Math.sin(angle);
      return { x, y };
    }
    cumulativeCells += CIRCLE_CELLS[i];
  }
  
  return { x: 0, y: 0 };
};

const getCircleIndexForPosition = (position: number): number => {
  if (position <= 0) {
    return 0; // Start position is on the side, treat as outermost
  }
  if (position > WINNING_POSITION) return CIRCLE_CELLS.length - 1;

  let cumulativeCells = 0;
  for (let i = 0; i < CIRCLE_CELLS.length; i++) {
    cumulativeCells += CIRCLE_CELLS[i];
    if (position <= cumulativeCells) {
      return i;
    }
  }
  return CIRCLE_CELLS.length - 1; // Fallback
};


const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(initialPlayer);
  const [diceValue, setDiceValue] = useState<number>(6);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.NotStarted);
  const [message, setMessage] = useState<string>('Welcome! Roll the dice to start.');
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [snakes, setSnakes] = useState<Map<number, number>>(new Map());
  const [ladders, setLadders] = useState<Map<number, number>>(new Map());
  const [animationDetails, setAnimationDetails] = useState<{ path: string; dur: string; } | null>(null);

  const circleIndex = useMemo(() => getCircleIndexForPosition(player.position), [player.position]);

  const generateGameElements = useCallback(() => {
    const occupiedPositions = new Set<number>([1, WINNING_POSITION]);
    const newSnakes = new Map<number, number>();
    const newLadders = new Map<number, number>();
    const minNumericalDistance = 10;
    const maxCircleSpan = 3; // A snake/ladder can't span more than this many circles

    // Generate snakes
    for (let i = 0; i < NUM_SNAKES; i++) {
        let start, end, startCircle, endCircle;
        let attempts = 0;
        do {
            attempts++;
            if (attempts > 200) {
                console.warn("Could not place a valid snake. Skipping.");
                break;
            }
            start = Math.floor(Math.random() * (WINNING_POSITION - minNumericalDistance)) + minNumericalDistance;
            end = Math.floor(Math.random() * (start - minNumericalDistance)) + 1;
            startCircle = getCircleIndexForPosition(start);
            endCircle = getCircleIndexForPosition(end);
        } while (
            occupiedPositions.has(start) || 
            occupiedPositions.has(end) || 
            startCircle < endCircle || // Snakes must go to an outer or same circle (lower index)
            startCircle - endCircle > maxCircleSpan // Constraint on circle span
        );
        
        if (attempts > 200) continue;

        occupiedPositions.add(start);
        occupiedPositions.add(end);
        newSnakes.set(start, end);
    }

    // Generate ladders
    for (let i = 0; i < NUM_LADDERS; i++) {
        let start, end, startCircle, endCircle;
        let attempts = 0;
        do {
            attempts++;
            if (attempts > 200) {
                console.warn("Could not place a valid ladder. Skipping.");
                break;
            }
            start = Math.floor(Math.random() * (WINNING_POSITION - minNumericalDistance)) + 1;
            end = Math.floor(Math.random() * (WINNING_POSITION - start - minNumericalDistance)) + start + minNumericalDistance;
            startCircle = getCircleIndexForPosition(start);
            endCircle = getCircleIndexForPosition(end);
        } while (
            occupiedPositions.has(start) || 
            occupiedPositions.has(end) ||
            endCircle < startCircle || // Ladders must go to an inner or same circle (higher index)
            endCircle - startCircle > maxCircleSpan // Constraint on circle span
        );

        if (attempts > 200) continue;
        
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
  
  const connectionPaths = useMemo(() => {
    const paths = new Map<number, string>();
    const allConnections = [...ladders.entries(), ...snakes.entries()];

    for(const [start, end] of allConnections) {
        const startPos = getPositionCoordinates(start);
        const endPos = getPositionCoordinates(end);
        const isSnake = snakes.has(start);
        
        if (isSnake) {
            const dx = endPos.x - startPos.x;
            const dy = endPos.y - startPos.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const perpX = -dy / dist;
            const perpY = dx / dist;

            const curveAmount = dist * 0.15; // Reduced from 0.2 for a tighter curve
            const cp1x = startPos.x + dx * 0.25 + perpX * curveAmount;
            const cp1y = startPos.y + dy * 0.25 + perpY * curveAmount;
            const cp2x = startPos.x + dx * 0.75 - perpX * curveAmount;
            const cp2y = startPos.y + dy * 0.75 - perpY * curveAmount;
            
            paths.set(start, `M ${startPos.x} ${startPos.y} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${endPos.x} ${endPos.y}`);
        } else {
             // Ladder path is handled visually in Board.tsx, this is for animation
             const controlX = (startPos.x + endPos.x) / 2;
             const controlY = (startPos.y + endPos.y) / 2;
             paths.set(start, `M ${startPos.x} ${startPos.y} Q ${controlX} ${controlY} ${endPos.x} ${endPos.y}`);
        }
    }
    return paths;
  }, [ladders, snakes]);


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
      
      setMessage(`You rolled a ${roll}. Moving to ${newPosition}...`);
      setPlayer(prev => ({ ...prev, position: newPosition }));

      setTimeout(() => {
        const snakeEnd = snakes.get(newPosition);
        const ladderEnd = ladders.get(newPosition);
        const finalDestination = snakeEnd || ladderEnd;

        if (finalDestination) {
            const path = connectionPaths.get(newPosition);
            if(path) {
                setMessage(snakeEnd ? 'Oh no, a snake!' : 'Yay, a ladder!');
                setAnimationDetails({ path, dur: '1.5s' });

                setTimeout(() => {
                    setMessage(snakeEnd ? `Slid down to ${snakeEnd}!` : `Climbed up to ${ladderEnd}!`);
                    setPlayer(prev => ({ ...prev, position: finalDestination }));
                    setAnimationDetails(null);
                     if (finalDestination === WINNING_POSITION) {
                        setGameStatus(GameStatus.Finished);
                        setMessage(`Congratulations! You've reached the end and won!`);
                    }
                    setIsRolling(false);
                }, 1500); // Animation duration
                return;
            }
        }
        
        if (newPosition === WINNING_POSITION) {
          setGameStatus(GameStatus.Finished);
          setMessage(`Congratulations! You've reached the end and won!`);
        }
        setIsRolling(false);

      }, 700); // Initial move duration

    }, 1000); // Dice roll duration
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center p-2 font-sans">
      <header className="text-center mb-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          Circular Snake & Ladder
        </h1>
        <p className="text-slate-400 mt-1 text-sm">A new twist on a classic game</p>
      </header>
      
      <main className="flex flex-col md:flex-row items-center justify-center gap-4 w-full max-w-6xl">
        <div className="w-full max-w-[300px] sm:max-w-[400px] md:max-w-[500px] lg:max-w-[600px] aspect-square">
          <Board 
            player={player} 
            snakes={snakes} 
            ladders={ladders} 
            animationDetails={animationDetails} 
            connectionPaths={connectionPaths}
            getPositionCoordinates={getPositionCoordinates}
            circleIndex={circleIndex}
          />
        </div>

        <div className="flex flex-col items-center gap-4 p-4 bg-slate-800/50 rounded-2xl shadow-lg border border-slate-700 w-full max-w-sm">
          <div className="text-center w-full">
            <h2 className="text-xl font-semibold text-slate-200">Game Status</h2>
            <p className="mt-2 text-lg min-h-[4rem] text-yellow-300 flex items-center justify-center text-center px-2">{message}</p>
          </div>

          <div className="flex items-center justify-center gap-4 w-full">
            <Dice value={diceValue} isRolling={isRolling} />
            <div className="flex flex-col gap-2">
               <button
                onClick={handleRollDice}
                disabled={isRolling || gameStatus === GameStatus.Finished}
                className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
              >
                {isRolling ? 'Rolling...' : (gameStatus === GameStatus.NotStarted ? 'Start' : 'Roll')}
              </button>
              <button
                onClick={resetGame}
                className="px-5 py-2 bg-pink-600 text-white font-bold rounded-lg shadow-md hover:bg-pink-500 transition-all duration-300 transform hover:scale-105"
              >
                {gameStatus === GameStatus.Finished ? 'Play Again' : 'New Game'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
