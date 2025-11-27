
import React, { useState, useEffect } from 'react';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from './icons/DiceIcons';

interface DiceProps {
  value: number;
  isRolling: boolean;
}

const diceComponents: React.FC<{className?: string}>[] = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

const Dice: React.FC<DiceProps> = ({ value, isRolling }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (isRolling) {
      const interval = setInterval(() => {
        setDisplayValue(Math.floor(Math.random() * 6) + 1);
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        setDisplayValue(value);
      }, 1000);

      return () => clearInterval(interval);
    } else {
        setDisplayValue(value);
    }
  }, [isRolling, value]);

  const DiceComponent = diceComponents[displayValue - 1];

  return (
    <div className="p-4 bg-slate-700 rounded-lg shadow-inner">
        <div className={`transition-transform duration-300 ${isRolling ? 'animate-spin' : ''}`}>
             {DiceComponent && <DiceComponent className="w-20 h-20 text-white" />}
        </div>
    </div>
  );
};

export default Dice;
