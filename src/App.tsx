import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, AlertTriangle, Terminal, Skull } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

const TRACKS = [
  { id: 1, title: 'SYS_OVERRIDE_01.WAV', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'CYBER_PULSE_02.WAV', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'NEON_DECAY_03.WAV', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Audio State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- GAME LOGIC ---
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setHasStarted(true);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !hasStarted) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { x: head.x + direction.x, y: head.y + direction.y };

      // Wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        setGameOver(true);
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, isPaused, hasStarted, generateFood]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (gameOver) resetGame();
        else if (!hasStarted) setHasStarted(true);
        else setIsPaused(p => !p);
        return;
      }

      if (!hasStarted || isPaused || gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction, gameOver, hasStarted, isPaused]);

  useEffect(() => {
    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [moveSnake]);

  useEffect(() => {
    if (gameOver && score > highScore) {
      setHighScore(score);
    }
  }, [gameOver, score, highScore]);

  // --- AUDIO LOGIC ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio playback failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  const handleTrackEnd = () => nextTrack();

  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-mono overflow-hidden relative selection:bg-[#ff00ff] selection:text-black">
      {/* Static Noise & Scanlines */}
      <div className="static-noise"></div>
      <div className="scanlines"></div>

      {/* Anaconda Background */}
      <div className="absolute inset-0 z-0 opacity-30 mix-blend-screen crt-flicker">
        <img 
          src="https://images.unsplash.com/photo-1534567059665-cb522225f826?auto=format&fit=crop&w=1920&q=80" 
          alt="Anaconda Background" 
          className="w-full h-full object-cover filter contrast-[1.5] saturate-[2] hue-rotate-[90deg] brightness-50"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-transparent to-black/90"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 screen-tear">
        
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-2 glitch tracking-tighter" data-text="ANACONDA_PROTOCOL">ANACONDA_PROTOCOL</h1>
          <div className="inline-flex items-center gap-2 bg-[#ff00ff] text-black px-4 py-1 text-xl font-bold uppercase tracking-widest shadow-[4px_4px_0px_#00ffff]">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
            <span>SYSTEM OVERRIDE ACTIVE</span>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="flex flex-col xl:flex-row gap-8 items-start w-full max-w-5xl">
          
          {/* Game Container */}
          <div className="flex-1 w-full flex flex-col items-center">
            <div className="relative bg-black/80 border-4 border-[#00ffff] shadow-[8px_8px_0px_#ff00ff] p-2">
              
              {/* The Grid */}
              <div 
                className="relative bg-[#050b14] grid"
                style={{ 
                  width: '400px', 
                  height: '400px', 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                  gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
                }}
              >
                {/* Grid Lines Overlay */}
                <div className="absolute inset-0 pointer-events-none" 
                     style={{
                       backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
                       backgroundSize: `${400/GRID_SIZE}px ${400/GRID_SIZE}px`,
                       opacity: 0.1
                     }}
                ></div>

                {/* Food */}
                <div 
                  className="bg-[#ff00ff] shadow-[0_0_15px_#ff00ff] animate-pulse"
                  style={{
                    gridColumnStart: food.x + 1,
                    gridRowStart: food.y + 1,
                    margin: '2px'
                  }}
                />

                {/* Snake */}
                {snake.map((segment, index) => (
                  <div 
                    key={`${segment.x}-${segment.y}-${index}`}
                    className={`${index === 0 ? 'bg-white shadow-[0_0_10px_#ffffff]' : 'bg-[#00ffff] shadow-[0_0_5px_#00ffff]'}`}
                    style={{
                      gridColumnStart: segment.x + 1,
                      gridRowStart: segment.y + 1,
                      margin: '1px'
                    }}
                  />
                ))}

                {/* Overlays */}
                {!hasStarted && !gameOver && (
                  <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                    <Play className="w-16 h-16 text-[#00ffff] mb-4 animate-pulse" />
                    <p className="text-2xl font-bold text-[#ff00ff] tracking-widest mb-2 glitch" data-text="AWAITING_INPUT">AWAITING_INPUT</p>
                    <p className="text-lg text-[#00ffff]">PRESS [SPACE] TO EXECUTE</p>
                  </div>
                )}

                {isPaused && !gameOver && hasStarted && (
                  <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-20">
                    <Pause className="w-16 h-16 text-[#00ffff] mb-4" />
                    <p className="text-2xl font-bold text-[#ff00ff] tracking-widest mb-2 glitch" data-text="SYS_PAUSED">SYS_PAUSED</p>
                    <p className="text-lg text-[#00ffff]">PRESS [SPACE] TO RESUME</p>
                  </div>
                )}

                {gameOver && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-20 border-4 border-[#ff00ff]">
                    <Skull className="w-20 h-20 text-[#ff00ff] mb-4 animate-bounce" />
                    <p className="text-4xl font-bold text-[#ff00ff] tracking-widest mb-2 glitch" data-text="FATAL_ERROR">FATAL_ERROR</p>
                    <p className="text-xl text-[#00ffff] mb-6">DATA_CORRUPTED: {score}</p>
                    <button 
                      onClick={resetGame}
                      className="px-6 py-2 bg-transparent border-2 border-[#00ffff] text-[#00ffff] text-xl font-bold tracking-widest hover:bg-[#00ffff] hover:text-black transition-colors shadow-[4px_4px_0px_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
                    >
                      [REBOOT_SEQUENCE]
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar: Music & Stats */}
          <div className="w-full xl:w-96 flex flex-col gap-8">
            
            {/* Stats Panel */}
            <div className="border-4 border-[#ff00ff] bg-black/80 p-6 shadow-[8px_8px_0px_#00ffff] relative">
              <div className="absolute -top-4 -left-4 bg-[#00ffff] text-black px-2 py-1 font-bold">DATABANKS</div>
              <h2 className="text-3xl text-[#ff00ff] border-b-2 border-[#ff00ff] pb-2 mb-4 mt-2">SYS_STATS</h2>
              <div className="flex justify-between text-2xl mb-2">
                <span>SCORE:</span>
                <span className="text-[#00ffff]">{score}</span>
              </div>
              <div className="flex justify-between text-2xl">
                <span>HIGH_SCORE:</span>
                <span className="text-[#00ffff]">{highScore}</span>
              </div>
            </div>

            {/* Music Player Panel */}
            <div className="border-4 border-[#00ffff] bg-black/80 p-6 shadow-[8px_8px_0px_#ff00ff] relative">
              <div className="absolute -top-4 -left-4 bg-[#ff00ff] text-black px-2 py-1 font-bold">AUDIO_LINK</div>
              <h2 className="text-3xl text-[#00ffff] border-b-2 border-[#00ffff] pb-2 mb-6 mt-2 flex items-center gap-2">
                <Terminal className="w-6 h-6" /> STREAM_ACTIVE
              </h2>
              
              <audio 
                ref={audioRef} 
                src={TRACKS[currentTrackIndex].url} 
                onEnded={handleTrackEnd}
              />

              {/* Track Info */}
              <div className="mb-6 p-4 border-2 border-[#ff00ff] bg-[#ff00ff]/10">
                <p className="text-sm text-[#ff00ff] mb-1">NOW_DECODING:</p>
                <p className="text-xl font-bold text-[#00ffff] truncate glitch" data-text={TRACKS[currentTrackIndex].title}>
                  {TRACKS[currentTrackIndex].title}
                </p>
              </div>

              {/* Controls */}
              <div className="flex justify-between items-center mb-6">
                <button onClick={prevTrack} className="p-2 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors">
                  <SkipBack className="w-6 h-6" />
                </button>
                <button onClick={togglePlay} className="p-4 border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-colors shadow-[4px_4px_0px_#00ffff] active:translate-x-1 active:translate-y-1 active:shadow-none">
                  {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                </button>
                <button onClick={nextTrack} className="p-2 border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors">
                  <SkipForward className="w-6 h-6" />
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-4 border-t-2 border-[#00ffff]/30 pt-4">
                <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
                  {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="w-full h-2 bg-black border border-[#00ffff] appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#ff00ff]"
                />
              </div>

              {/* Track List */}
              <div className="mt-6 flex flex-col gap-2">
                {TRACKS.map((track, index) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setCurrentTrackIndex(index);
                      setIsPlaying(true);
                    }}
                    className={`text-left px-3 py-2 text-sm border ${
                      index === currentTrackIndex 
                        ? 'border-[#ff00ff] bg-[#ff00ff]/20 text-[#ff00ff]' 
                        : 'border-transparent text-[#00ffff]/60 hover:border-[#00ffff]/50 hover:text-[#00ffff]'
                    } transition-colors flex justify-between items-center`}
                  >
                    <span className="truncate">{track.title}</span>
                    {index === currentTrackIndex && isPlaying && (
                      <div className="flex gap-1 h-3 items-end">
                        <div className="w-1 bg-[#ff00ff] animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0s' }}></div>
                        <div className="w-1 bg-[#ff00ff] animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-1 bg-[#ff00ff] animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
