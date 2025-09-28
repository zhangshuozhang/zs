"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// 游戏常量
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 50;

// 游戏类型定义
type Position = {
  x: number;
  y: number;
};

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export default function SnakeGame() {
  // 游戏状态
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>("RIGHT");
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);

  // 生成随机食物位置
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // 确保食物不会出现在蛇身上
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // 初始化食物
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  // 处理键盘输入
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 防止方向键滚动页面
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === " " || e.key === "Spacebar") {
        // 空格键暂停/继续游戏
        setIsPaused(prev => !prev);
      } else if (!gameOverRef.current && !isPaused) {
        // 控制蛇的方向 (支持方向键和WASD)
        if ((e.key === "ArrowUp" || e.key.toLowerCase() === "w") && directionRef.current !== "DOWN") {
          directionRef.current = "UP";
          setDirection("UP");
        } else if ((e.key === "ArrowDown" || e.key.toLowerCase() === "s") && directionRef.current !== "UP") {
          directionRef.current = "DOWN";
          setDirection("DOWN");
        } else if ((e.key === "ArrowLeft" || e.key.toLowerCase() === "a") && directionRef.current !== "RIGHT") {
          directionRef.current = "LEFT";
          setDirection("LEFT");
        } else if ((e.key === "ArrowRight" || e.key.toLowerCase() === "d") && directionRef.current !== "LEFT") {
          directionRef.current = "RIGHT";
          setDirection("RIGHT");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused]);

  // 更新游戏状态
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
  }, [direction, gameOver]);

  // 游戏主循环
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // 根据方向移动蛇头
        switch (directionRef.current) {
          case "UP":
            head.y -= 1;
            break;
          case "DOWN":
            head.y += 1;
            break;
          case "LEFT":
            head.x -= 1;
            break;
          case "RIGHT":
            head.x += 1;
            break;
        }

        // 检查是否撞墙
        if (
          head.x < 0 ||
          head.x >= GRID_SIZE ||
          head.y < 0 ||
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        // 检查是否撞到自己
        if (prevSnake.some((segment, index) => index > 0 && segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];
        
        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
          // 生成新的食物
          setFood(generateFood());
          // 增加分数
          setScore(prev => prev + 10);
          // 提高速度（限制最小值）
          setSpeed(prev => Math.max(MIN_SPEED, prev - 5));
        } else {
          // 移除尾部
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [food, gameOver, isPaused, speed, generateFood]);

  // 重置游戏
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection("RIGHT");
    directionRef.current = "RIGHT";
    setGameOver(false);
    gameOverRef.current = false;
    setScore(0);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood());
  };

  // 渲染游戏网格
  const renderGrid = () => {
    const grid = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const isSnakeHead = snake[0].x === x && snake[0].y === y;
        const isSnakeBody = snake.some(
          (segment, index) => index > 0 && segment.x === x && segment.y === y
        );
        const isFood = food.x === x && food.y === y;

        let cellClass = "border border-gray-800/30";

        if (isSnakeHead) {
          cellClass += " bg-gradient-to-br from-green-500 to-emerald-600 rounded-sm shadow-md";
        } else if (isSnakeBody) {
          cellClass += " bg-gradient-to-br from-green-400 to-lime-500 rounded-sm";
        } else if (isFood) {
          cellClass += " bg-gradient-to-br from-red-500 to-rose-600 rounded-full shadow-md animate-pulse";
        } else {
          cellClass += " bg-gray-800/50";
        }

        grid.push(
          <div
            key={`${x}-${y}`}
            className={cellClass}
            style={{
              width: `${CELL_SIZE}px`,
              height: `${CELL_SIZE}px`,
            }}
          />
        );
      }
    }
    return grid;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <header className="text-center mb-6">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-emerald-400 to-cyan-400 mb-2 py-2">
            贪吃蛇游戏
          </h1>
          <p className="text-gray-400 text-lg">使用方向键或WASD控制蛇的方向</p>
        </header>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
          {/* 游戏面板 */}
          <div className="flex flex-col items-center">
            <div 
              className="grid border-4 border-gray-700/50 rounded-xl overflow-hidden shadow-2xl shadow-emerald-500/10 bg-gray-900/30 backdrop-blur-sm"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
              }}
            >
              {renderGrid()}
            </div>

            {/* 游戏状态面板 */}
            <div className="mt-6 flex flex-col items-center w-full max-w-xs">
              <div className="flex gap-6 md:gap-8 mb-4 w-full justify-center">
                <div className="flex flex-col items-center bg-gray-800/50 px-4 py-2 rounded-lg">
                  <span className="text-emerald-400 text-sm">分数</span>
                  <span className="text-2xl font-bold text-white">{score}</span>
                </div>
                <div className="flex flex-col items-center bg-gray-800/50 px-4 py-2 rounded-lg">
                  <span className="text-cyan-400 text-sm">长度</span>
                  <span className="text-2xl font-bold text-white">{snake.length}</span>
                </div>
                <div className="flex flex-col items-center bg-gray-800/50 px-4 py-2 rounded-lg">
                  <span className="text-rose-400 text-sm">速度</span>
                  <span className="text-2xl font-bold text-white">{Math.round((INITIAL_SPEED - speed) / 5) + 1}</span>
                </div>
              </div>

              {(gameOver || isPaused) && (
                <div className={`mb-4 p-4 rounded-lg text-center w-full max-w-xs ${gameOver ? 'bg-gradient-to-r from-rose-900/70 to-red-900/70' : 'bg-gradient-to-r from-amber-900/70 to-yellow-900/70'}`}>
                  <h2 className={`text-xl md:text-2xl font-bold ${gameOver ? 'text-rose-400' : 'text-amber-400'}`}>
                    {gameOver ? '游戏结束!' : '游戏暂停'}
                  </h2>
                  {gameOver && <p className="text-lg mt-1">最终分数: {score}</p>}
                </div>
              )}

              <div className="flex gap-3 md:gap-4 mt-2 w-full max-w-xs">
                <button
                  onClick={() => setIsPaused(prev => !prev)}
                  disabled={gameOver}
                  className={`flex-1 py-3 rounded-lg font-semibold transition-all duration-300 ${
                    gameOver 
                      ? 'bg-gray-700 cursor-not-allowed' 
                      : isPaused 
                        ? 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500' 
                        : 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500'
                  }`}
                >
                  {isPaused ? "继续 ▶" : "暂停 ⏸"}
                </button>
                <button
                  onClick={resetGame}
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg font-semibold transition-all duration-300"
                >
                  重新开始
                </button>
              </div>
            </div>
          </div>

          {/* 控制说明和信息面板 */}
          <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/80 border border-gray-700/50 rounded-2xl p-6 max-w-md w-full backdrop-blur-sm shadow-xl">
            <h2 className="text-2xl font-bold mb-5 text-center text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              游戏控制
            </h2>
            <div className="grid grid-cols-2 gap-3 md:gap-4 mb-6">
              <div className="flex flex-col items-center p-3 bg-gray-800/50 rounded-lg">
                <span className="text-2xl mb-1">↑</span>
                <span className="text-sm text-gray-300">上 (W)</span>
              </div>
              <div className="flex flex-col items-center p-3 bg-gray-800/50 rounded-lg">
                <span className="text-2xl mb-1">↓</span>
                <span className="text-sm text-gray-300">下 (S)</span>
              </div>
              <div className="flex flex-col items-center p-3 bg-gray-800/50 rounded-lg">
                <span className="text-2xl mb-1">←</span>
                <span className="text-sm text-gray-300">左 (A)</span>
              </div>
              <div className="flex flex-col items-center p-3 bg-gray-800/50 rounded-lg">
                <span className="text-2xl mb-1">→</span>
                <span className="text-sm text-gray-300">右 (D)</span>
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-emerald-400 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                游戏规则
              </h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>控制蛇吃到红色食物以增加分数和长度</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>蛇不能撞墙或撞到自己的身体</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-1">•</span>
                  <span>随着分数增加，蛇的移动速度会加快</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-gray-800/50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-2 text-cyan-400 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-500"></span>
                小贴士
              </h3>
              <p className="text-sm text-gray-300">
                随着游戏进行，速度会逐渐增加，需要更精准的控制。规划好路线，避免被困住！
              </p>
            </div>
          </div>
        </div>

        {/* 移动端按钮控制 */}
        <div className="mt-8 md:hidden">
          <div className="grid grid-cols-3 gap-3 max-w-[200px] mx-auto">
            <div></div>
            <button
              onClick={() => {
                if (directionRef.current !== "DOWN") {
                  directionRef.current = "UP";
                  setDirection("UP");
                }
              }}
              className="p-4 bg-gradient-to-b from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl text-center font-bold text-xl border border-gray-600 shadow-md active:scale-95 transition-transform"
            >
              ↑
            </button>
            <div></div>
            
            <button
              onClick={() => {
                if (directionRef.current !== "RIGHT") {
                  directionRef.current = "LEFT";
                  setDirection("LEFT");
                }
              }}
              className="p-4 bg-gradient-to-b from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl text-center font-bold text-xl border border-gray-600 shadow-md active:scale-95 transition-transform"
            >
              ←
            </button>
            <button
              onClick={() => {
                if (directionRef.current !== "UP") {
                  directionRef.current = "DOWN";
                  setDirection("DOWN");
                }
              }}
              className="p-4 bg-gradient-to-b from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl text-center font-bold text-xl border border-gray-600 shadow-md active:scale-95 transition-transform"
            >
              ↓
            </button>
            <button
              onClick={() => {
                if (directionRef.current !== "LEFT") {
                  directionRef.current = "RIGHT";
                  setDirection("RIGHT");
                }
              }}
              className="p-4 bg-gradient-to-b from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl text-center font-bold text-xl border border-gray-600 shadow-md active:scale-95 transition-transform"
            >
              →
            </button>
          </div>
          
          <div className="flex gap-3 mt-6 max-w-xs mx-auto">
            <button
              onClick={() => setIsPaused(prev => !prev)}
              disabled={gameOver}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all ${
                gameOver 
                  ? 'bg-gray-700 cursor-not-allowed' 
                  : isPaused 
                    ? 'bg-gradient-to-r from-emerald-600 to-green-600' 
                    : 'bg-gradient-to-r from-amber-600 to-yellow-600'
              }`}
            >
              {isPaused ? "继续 ▶" : "暂停 ⏸"}
            </button>
            <button
              onClick={resetGame}
              className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg font-semibold"
            >
              重新开始
            </button>
          </div>
        </div>
      </div>

      <footer className="mt-8 text-center text-gray-500 text-sm">
        <p>使用方向键或WASD控制，空格键暂停游戏</p>
      </footer>
    </div>
  );
}
