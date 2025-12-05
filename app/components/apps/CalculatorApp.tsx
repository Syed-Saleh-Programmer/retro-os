'use client';

import { useState } from 'react';
import { useProceduralAudio } from '@/hooks/useProceduralAudio';

type Operation = '+' | '-' | '*' | '/' | null;

interface CalculatorState {
  display: string;
  currentValue: number;
  previousValue: number;
  operation: Operation;
  waitingForOperand: boolean;
}

export default function CalculatorApp() {
  const { play: playSound } = useProceduralAudio();
  
  const [state, setState] = useState<CalculatorState>({
    display: '0',
    currentValue: 0,
    previousValue: 0,
    operation: null,
    waitingForOperand: false,
  });

  /**
   * Handle number button clicks
   */
  const handleNumberClick = (num: string) => {
    playSound('keyClack', 0.3);

    setState((prev) => {
      if (prev.waitingForOperand) {
        return {
          ...prev,
          display: num,
          currentValue: parseFloat(num),
          waitingForOperand: false,
        };
      }

      const newDisplay = prev.display === '0' ? num : prev.display + num;
      return {
        ...prev,
        display: newDisplay,
        currentValue: parseFloat(newDisplay),
      };
    });
  };

  /**
   * Handle decimal point button click
   */
  const handleDecimalClick = () => {
    playSound('keyClack', 0.3);

    setState((prev) => {
      if (prev.waitingForOperand) {
        return {
          ...prev,
          display: '0.',
          currentValue: 0,
          waitingForOperand: false,
        };
      }

      if (prev.display.includes('.')) {
        return prev;
      }

      return {
        ...prev,
        display: prev.display + '.',
      };
    });
  };

  /**
   * Perform calculation based on operation
   */
  const calculate = (prev: number, current: number, operation: Operation): number => {
    switch (operation) {
      case '+':
        return prev + current;
      case '-':
        return prev - current;
      case '*':
        return prev * current;
      case '/':
        return current !== 0 ? prev / current : 0;
      default:
        return current;
    }
  };

  /**
   * Handle operation button clicks (+, -, *, /)
   */
  const handleOperationClick = (op: Operation) => {
    playSound('keyClack', 0.3);

    setState((prev) => {
      if (prev.operation && !prev.waitingForOperand) {
        // Chain operations: calculate previous operation first
        const result = calculate(prev.previousValue, prev.currentValue, prev.operation);
        return {
          display: String(result),
          currentValue: result,
          previousValue: result,
          operation: op,
          waitingForOperand: true,
        };
      }

      return {
        ...prev,
        previousValue: prev.currentValue,
        operation: op,
        waitingForOperand: true,
      };
    });
  };

  /**
   * Handle equals button click
   */
  const handleEqualsClick = () => {
    playSound('keyClack', 0.3);

    setState((prev) => {
      if (!prev.operation) {
        return prev;
      }

      const result = calculate(prev.previousValue, prev.currentValue, prev.operation);
      return {
        display: String(result),
        currentValue: result,
        previousValue: 0,
        operation: null,
        waitingForOperand: true,
      };
    });
  };

  /**
   * Handle clear button click
   */
  const handleClearClick = () => {
    playSound('keyClack', 0.3);

    setState({
      display: '0',
      currentValue: 0,
      previousValue: 0,
      operation: null,
      waitingForOperand: false,
    });
  };

  return (
    <div className="flex flex-col h-full p-6 gap-4 bg-white">
      {/* Display */}
      <div className="bg-gray-100 rounded-lg p-6 text-right border border-gray-200">
        <div className="text-4xl font-semibold text-gray-900 font-mono break-all min-h-[48px] flex items-center justify-end">
          {state.display}
        </div>
      </div>

      {/* Button Grid */}
      <div className="grid grid-cols-4 gap-2 flex-1">
        {/* Row 1: 7, 8, 9, / */}
        <CalcButton onClick={() => handleNumberClick('7')}>7</CalcButton>
        <CalcButton onClick={() => handleNumberClick('8')}>8</CalcButton>
        <CalcButton onClick={() => handleNumberClick('9')}>9</CalcButton>
        <CalcButton onClick={() => handleOperationClick('/')} operation>÷</CalcButton>

        {/* Row 2: 4, 5, 6, * */}
        <CalcButton onClick={() => handleNumberClick('4')}>4</CalcButton>
        <CalcButton onClick={() => handleNumberClick('5')}>5</CalcButton>
        <CalcButton onClick={() => handleNumberClick('6')}>6</CalcButton>
        <CalcButton onClick={() => handleOperationClick('*')} operation>×</CalcButton>

        {/* Row 3: 1, 2, 3, - */}
        <CalcButton onClick={() => handleNumberClick('1')}>1</CalcButton>
        <CalcButton onClick={() => handleNumberClick('2')}>2</CalcButton>
        <CalcButton onClick={() => handleNumberClick('3')}>3</CalcButton>
        <CalcButton onClick={() => handleOperationClick('-')} operation>−</CalcButton>

        {/* Row 4: 0, ., =, + */}
        <CalcButton onClick={() => handleNumberClick('0')}>0</CalcButton>
        <CalcButton onClick={handleDecimalClick}>.</CalcButton>
        <CalcButton onClick={handleEqualsClick} operation>=</CalcButton>
        <CalcButton onClick={() => handleOperationClick('+')} operation>+</CalcButton>

        {/* Row 5: Clear button spanning 4 columns */}
        <CalcButton onClick={handleClearClick} className="col-span-4" clear>Clear</CalcButton>
      </div>
    </div>
  );
}

/**
 * Reusable calculator button component
 */
interface CalcButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  operation?: boolean;
  clear?: boolean;
  className?: string;
}

function CalcButton({ onClick, children, operation = false, clear = false, className = '' }: CalcButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        rounded-lg text-lg font-medium
        transition-all duration-100
        active:scale-95
        ${clear 
          ? 'bg-red-500 hover:bg-red-600 text-white' 
          : operation 
            ? 'bg-blue-500 hover:bg-blue-600 text-white font-semibold' 
            : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
        }
        ${className}
      `}
    >
      {children}
    </button>
  );
}
