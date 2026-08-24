import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, Volume2, Volume1, VolumeX, Play, Pause, Disc, Sparkles, ChevronRight, Sliders } from 'lucide-react';

interface MusicTrack {
  title: string;
  artist: string;
  url: string;
}

const PLAYLIST: MusicTrack[] = [
  {
    title: 'Piano & Strings Symphony',
    artist: 'Gala Instrumental',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=ambient-piano-logo-11654.mp3',
  },
  {
    title: 'Cinematic Dream Waltz',
    artist: 'Orchestral Celebration',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=cinematic-piano-strings-10711.mp3',
  },
  {
    title: 'Triumphant Academic Anthem',
    artist: 'Graduation Symphony',
    url: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3?filename=hopeful-piano-112621.mp3',
  },
];

interface MusicPlayerProps {
  autoPlayTrigger?: boolean;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ autoPlayTrigger }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio
  useEffect(() => {
    const audio = new Audio(PLAYLIST[currentTrackIndex].url);
    audio.loop = true;
    audio.volume = isMuted ? 0 : volume;
    audioRef.current = audio;

    const handleEnded = () => {
      // Next track
      setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    };

    audio.addEventListener('ended', handleEnded);

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
    };
  }, [currentTrackIndex]);

  // Handle external autoplay trigger (e.g. from entrance intro envelope)
  useEffect(() => {
    if (autoPlayTrigger && audioRef.current && !isPlaying) {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setHasInteracted(true);
        })
        .catch(() => {});
    }
  }, [autoPlayTrigger]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasInteracted(true);
        })
        .catch((err) => {
          console.warn('Audio playback error', err);
          setIsPlaying(false);
        });
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const handleNextTrack = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
  };

  const currentTrack = PLAYLIST[currentTrackIndex];

  return (
    <div className="fixed top-4 left-4 sm:top-5 sm:left-6 z-50">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="relative"
      >
        {/* Main Floating Compact Widget */}
        <div
          className={`glass-card-lilac rounded-full border border-amber-400/60 shadow-[0_4px_25px_rgba(0,0,0,0.5)] transition-all duration-300 flex items-center p-1 sm:p-1.5 ${
            isExpanded ? 'pr-3 bg-[#16072e]/95' : 'bg-[#120726]/85 hover:border-amber-300'
          }`}
        >
          {/* Circular Play/Pause & Vinyl Disc */}
          <button
            onClick={togglePlay}
            title={isPlaying ? 'Pausar música de fondo' : 'Reproducir música de fondo clásica'}
            aria-label="Reproducir o pausar música"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-600 flex items-center justify-center text-purple-950 shadow-md transition-transform active:scale-90 shrink-0"
          >
            {isPlaying ? (
              <>
                {/* Rotating disc animation */}
                <Disc className="w-5 h-5 sm:w-6 sm:h-6 animate-[spin_4s_linear_infinite]" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-300"></span>
                </span>
              </>
            ) : (
              <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />
            )}
          </button>

          {/* Equalizer Wave / Text Badge */}
          <div
            onClick={() => setIsExpanded(!isExpanded)}
            className="cursor-pointer flex items-center space-x-2 px-2.5 py-0.5 select-none"
          >
            {isPlaying ? (
              <div className="flex items-end space-x-0.5 h-4">
                <span className="w-1 bg-amber-300 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-2"></span>
                <span className="w-1 bg-amber-400 rounded-full animate-[pulse_0.9s_ease-in-out_infinite] h-4"></span>
                <span className="w-1 bg-amber-300 rounded-full animate-[pulse_0.7s_ease-in-out_infinite] h-3"></span>
                <span className="w-1 bg-amber-400 rounded-full animate-[pulse_1.1s_ease-in-out_infinite] h-4"></span>
              </div>
            ) : (
              <Music className="w-3.5 h-3.5 text-purple-300" />
            )}

            <div className="hidden sm:block text-left">
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300 block leading-tight">
                {isPlaying ? 'Música Clásica' : 'Música'}
              </span>
              <span className="text-[9px] text-purple-200 block truncate max-w-[90px]">
                {isPlaying ? currentTrack.title : 'Tocar para sonar'}
              </span>
            </div>
          </div>

          {/* Quick Mute / Unmute Button */}
          <button
            onClick={toggleMute}
            title={isMuted ? 'Activar sonido' : 'Silenciar'}
            aria-label="Silenciar o activar sonido"
            className="p-1.5 rounded-full hover:bg-purple-900/60 text-amber-300 transition-colors shrink-0"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : volume < 0.5 ? (
              <Volume1 className="w-4 h-4 text-amber-300" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>

          {/* Expand Settings toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title="Ajustar volumen y pistas"
            aria-label="Controles de audio avanzados"
            className={`p-1.5 rounded-full text-purple-300 hover:text-white transition-transform ${
              isExpanded ? 'rotate-90 text-amber-300' : ''
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Expanded Floating Control Panel */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-14 left-0 w-64 sm:w-72 rounded-2xl glass-card-lilac border border-amber-400/60 p-4 shadow-2xl bg-[#16072e]/98 text-white space-y-3 z-50 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-purple-800/60 pb-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300">
                  <Music className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ambiente Musical de Gala</span>
                </div>
                <span className="text-[10px] text-purple-300 font-mono">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
              </div>

              {/* Track Info */}
              <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-400/30">
                <p className="text-xs font-bold text-white truncate">
                  {currentTrack.title}
                </p>
                <p className="text-[10px] text-amber-300/80">
                  {currentTrack.artist}
                </p>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-purple-200 font-semibold">
                  <span>Control de Volumen</span>
                  <span className="text-amber-300 font-mono">{isMuted ? 'Silenciado' : `${Math.round(volume * 100)}%`}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={toggleMute}
                    className="text-purple-300 hover:text-amber-300 p-1"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-amber-300" />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="Ajustar volumen"
                    className="w-full accent-amber-400 h-1.5 bg-purple-900 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Action Buttons: Next Track / Close */}
              <div className="flex items-center justify-between pt-1 border-t border-purple-800/60 text-xs">
                <button
                  onClick={handleNextTrack}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-900/80 hover:bg-purple-800 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center space-x-1 transition-colors"
                >
                  <span>Siguiente Pieza</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                </button>

                <button
                  onClick={() => setIsExpanded(false)}
                  className="px-3 py-1 rounded-lg text-purple-300 hover:text-white text-[11px]"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
