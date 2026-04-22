import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Direction, Point } from '../types';
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from '../constants';

interface SnakeGameProps {
  onScoreUpdate: (score: number) => void;
  isPaused?: boolean;
}

const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreUpdate, isPaused }) => {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isColliding = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isColliding) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection(Direction.RIGHT);
    setGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
    onScoreUpdate(0);
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Check boundaries
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self-collision
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const nextSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreUpdate(newScore);
        setFood(generateFood(nextSnake));
        setSpeed((prev) => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
      } else {
        nextSnake.pop();
      }

      return nextSnake;
    });
  }, [direction, food, gameOver, isPaused, score, generateFood, onScoreUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== Direction.DOWN) setDirection(Direction.UP); break;
        case 'ArrowDown': if (direction !== Direction.UP) setDirection(Direction.DOWN); break;
        case 'ArrowLeft': if (direction !== Direction.RIGHT) setDirection(Direction.LEFT); break;
        case 'ArrowRight': if (direction !== Direction.LEFT) setDirection(Direction.RIGHT); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const gameLoop = useCallback((timestamp: number) => {
    if (timestamp - lastUpdateRef.current >= speed) {
      moveSnake();
      lastUpdateRef.current = timestamp;
    }
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [moveSnake, speed]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameLoop]);

  return (
    <div className="relative flex flex-col items-center">
      <div 
        className="relative bg-slate-900 rounded-lg overflow-hidden neon-border-cyan"
        style={{ width: 400, height: 400 }}
      >
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-10 grid grid-cols-20 grid-rows-20 pointer-events-none">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-neon-cyan" />
          ))}
        </div>

        {/* Snake segments */}
        {snake.map((segment, i) => (
          <motion.div
            key={`${i}-${segment.x}-${segment.y}`}
            className="absolute bg-neon-cyan rounded-sm z-10"
            animate={{
              left: `${(segment.x / GRID_SIZE) * 100}%`,
              top: `${(segment.y / GRID_SIZE) * 100}%`,
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              scale: i === 0 ? 1.1 : 1,
              opacity: 1 - (i / snake.length) * 0.5
            }}
            transition={{ duration: speed / 1000, ease: "linear" }}
          />
        ))}

        {/* Food */}
        <motion.div
          className="absolute bg-neon-magenta rounded-full shadow-[0_0_15px_var(--color-neon-magenta)] z-20"
          animate={{
            left: `${(food.x / GRID_SIZE) * 100}%`,
            top: `${(food.y / GRID_SIZE) * 100}%`,
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />

        {/* Game Over Overlay */}
        <AnimatePresence>
          {gameOver && (
            <motion.div 
              className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <h2 className="text-4xl font-bold neon-text-magenta mb-4">SYSTEM CRITICAL</h2>
              <p className="text-xl text-white mb-6 uppercase tracking-widest font-mono">Game Over</p>
              <p className="text-2xl text-neon-cyan mb-8 font-mono">Score: {score}</p>
              <button 
                onClick={resetGame}
                className="px-8 py-3 bg-transparent border-2 border-neon-cyan text-neon-cyan rounded hover:bg-neon-cyan/20 transition-all uppercase font-bold tracking-widest"
              >
                Restart System
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pause Overlay */}
        <AnimatePresence>
          {isPaused && !gameOver && (
            <motion.div 
              className="absolute inset-0 z-40 bg-black/40 flex items-center justify-center backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="bg-slate-900/80 p-6 rounded-full border border-neon-cyan/50 animate-pulse">
                <p className="text-neon-cyan font-mono tracking-widest text-sm">PAUSED</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex gap-8 font-mono">
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Current Flux</span>
          <span className="text-2xl font-bold neon-text-cyan">{score}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-zinc-500 uppercase tracking-tighter">Refresh Rate</span>
          <span className="text-2xl font-bold text-white">{(1000/speed).toFixed(1)}Hz</span>
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;
