import { useState, useEffect, useRef, type CSSProperties } from "react";
import InnerBg from "../../imports/InnerBg";
import svgPaths from "../../imports/svg-hffhxrmhjv";
import imgMyMascot1 from "../../assets/my-mascot.png";

interface Track {
  title: string;
  duration: number;
  audioUrl?: string;
}

const defaultPlaylist: Track[] = [
  { title: "Moonlit Purr", duration: 215 },
  { title: "Pixel Dreams", duration: 183 },
  { title: "Neko Wave", duration: 247 },
  { title: "Star Whisker", duration: 196 },
  { title: "Crystal Meow", duration: 228 },
];

export default function MusicPlayer() {
  const dragRegion: CSSProperties & { WebkitAppRegion?: "drag" } = {
    WebkitAppRegion: "drag",
  };
  const noDragRegion: CSSProperties & { WebkitAppRegion?: "no-drag" } = {
    WebkitAppRegion: "no-drag",
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [tracks, setTracks] = useState<Track[]>(defaultPlaylist);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const vinylRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef(0);
  const lastTimestampRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const track = tracks[currentTrack];
  const duration = track.duration;

  // Handle real audio playback for uploaded files
  useEffect(() => {
    if (track.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.src = track.audioUrl;
      if (isPlaying) audioRef.current.play();
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    }
  }, [currentTrack, track.audioUrl]);

  // Sync play/pause with audio
  useEffect(() => {
    if (track.audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, track.audioUrl]);

  // Timer for mock tracks / time tracking
  useEffect(() => {
    if (isPlaying) {
      if (track.audioUrl && audioRef.current) {
        // Use audio element's timeupdate for real files
        const audio = audioRef.current;
        const onTimeUpdate = () => {
          setCurrentTime(audio.currentTime);
        };
        const onEnded = () => {
          handleNext();
        };
        audio.addEventListener("timeupdate", onTimeUpdate);
        audio.addEventListener("ended", onEnded);
        return () => {
          audio.removeEventListener("timeupdate", onTimeUpdate);
          audio.removeEventListener("ended", onEnded);
        };
      } else {
        // Mock timer for demo tracks
        intervalRef.current = setInterval(() => {
          setCurrentTime((prev) => {
            if (prev >= duration) {
              handleNext();
              return 0;
            }
            return prev + 0.1;
          });
        }, 100);
        return () => {
          if (intervalRef.current) clearInterval(intervalRef.current);
        };
      }
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, duration, currentTrack, track.audioUrl]);

  useEffect(() => {
    setProgress(duration > 0 ? (currentTime / duration) * 100 : 0);
  }, [currentTime, duration]);

  const handleNext = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
    setCurrentTime(0);
  };

  const handlePrev = () => {
    if (currentTime > 3) {
      setCurrentTime(0);
      if (audioRef.current && track.audioUrl) audioRef.current.currentTime = 0;
    } else {
      setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
      setCurrentTime(0);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    seekFromEvent(e.clientX);
  };

  const seekFromEvent = (clientX: number) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = percent * duration;
    setCurrentTime(newTime);
    if (audioRef.current && track.audioUrl) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleProgressDown = (e: React.MouseEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    seekFromEvent(e.clientX);
    const onMove = (ev: MouseEvent) => {
      if (isDraggingRef.current) seekFromEvent(ev.clientX);
    };
    const onUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newTracks: Track[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const name = file.name.replace(/\.[^/.]+$/, "");
      // Get real duration via temp audio
      const tempAudio = new Audio(url);
      tempAudio.addEventListener("loadedmetadata", () => {
        newTracks.push({
          title: name,
          duration: tempAudio.duration,
          audioUrl: url,
        });
        if (newTracks.length === files.length) {
          setTracks((prev) => [...prev, ...newTracks]);
          // Jump to first uploaded track
          setCurrentTrack(tracks.length);
          setCurrentTime(0);
          setIsPlaying(true);
        }
      });
    });
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // Vinyl rotation with pause support
  useEffect(() => {
    if (isPlaying) {
      lastTimestampRef.current = null;
      const animate = (timestamp: number) => {
        if (lastTimestampRef.current === null) {
          lastTimestampRef.current = timestamp;
        }
        const delta = timestamp - lastTimestampRef.current;
        lastTimestampRef.current = timestamp;
        rotationRef.current = (rotationRef.current + (delta / 12000) * 360) % 360;
        if (vinylRef.current) {
          vinylRef.current.style.transform = `rotate(${rotationRef.current}deg)`;
        }
        animFrameRef.current = requestAnimationFrame(animate);
      };
      animFrameRef.current = requestAnimationFrame(animate);
      return () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };
    } else {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      // Keep current rotation — don't reset
    }
  }, [isPlaying]);

  return (
    <div
      className="flex items-center justify-center w-full h-full bg-transparent p-[10px]"
      style={dragRegion}
    >
      <div className="relative flex items-center">
        {/* Vinyl Record */}
        <div
          ref={vinylRef}
          className="relative z-0 w-[220px] h-[220px] flex-shrink-0"
        >
          <InnerBg />
          {/* Song title on the disc */}
          <div className="absolute inset-0 pointer-events-none">
            <svg className="absolute inset-0 size-full" viewBox="0 0 220 220">
              <defs>
                <path
                  id="disc-text-top"
                  d="M 110,110 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
                  fill="none"
                />
                <path
                  id="disc-text-bottom"
                  d="M 110,110 m 68,0 a 68,68 0 1,1 -136,0 a 68,68 0 1,1 136,0"
                  fill="none"
                />
              </defs>
              <text
                fill="rgba(255,255,255,0.8)"
                style={{
                  fontFamily: "'Pixelify Sans', sans-serif",
                  fontSize: "11px",
                  fontWeight: 500,
                  letterSpacing: "3px",
                }}
              >
                <textPath href="#disc-text-top" startOffset="50%" textAnchor="middle">
                  {track.title}
                </textPath>
              </text>
              <text
                fill="rgba(255,255,255,0.5)"
                style={{
                  fontFamily: "'Pixelify Sans', sans-serif",
                  fontSize: "9px",
                  fontWeight: 400,
                  letterSpacing: "2px",
                }}
              >
                <textPath href="#disc-text-bottom" startOffset="50%" textAnchor="middle">
                  ✦ NOW PLAYING ✦
                </textPath>
              </text>
            </svg>
          </div>
        </div>

        {/* Player Card - overlaps the vinyl */}
        <div className="relative z-10 -ml-[90px] w-[300px] h-[230px]">
          <div className="bg-[rgba(216,173,223,0.45)] backdrop-blur-[12px] relative rounded-[10px] size-full overflow-hidden">
            {/* Border overlay */}
            <div className="absolute border border-[rgba(132,52,116,0.4)] border-solid inset-[-1px] pointer-events-none rounded-[11px] shadow-[0px_4px_12px_0px_rgba(109,40,165,0.15)]" />

            {/* Song Title */}
            <p
              className="absolute top-[8px] left-1/2 -translate-x-1/2 text-[22px] text-[rgba(74,39,138,0.8)] tracking-[2.2px] whitespace-nowrap"
              style={{ fontFamily: "'Pixelify Sans', sans-serif", fontWeight: 500 }}
            >
              {track.title}
            </p>

            {/* Mascot Image - clickable to upload music */}
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              multiple
              className="hidden"
              style={noDragRegion}
              onChange={handleFileUpload}
            />
            <div
              className="absolute w-[116px] h-[133px] left-1/2 -translate-x-1/2 top-[28px] rounded-[12px] overflow-hidden cursor-pointer"
              style={noDragRegion}
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload music"
            >
              <img
                alt="mascot - click to upload music"
                className="absolute inset-0 max-w-none object-cover opacity-80 pointer-events-none size-full"
                src={imgMyMascot1}
              />
            </div>

            {/* Progress Bar */}
            <div
              ref={progressRef}
              className="absolute h-[6px] left-[60px] right-[20px] rounded-[10px] top-[170px] bg-[rgba(74,39,138,0.25)] cursor-pointer"
              style={noDragRegion}
              onMouseDown={handleProgressDown}
            >
              <div
                className="h-full rounded-[10px] bg-[rgba(62,33,116,0.5)] transition-[width] duration-100"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full bg-[rgba(62,33,116,0.7)] -translate-x-1/2"
                style={{ left: `${Math.min(progress, 100)}%` }}
              />
            </div>

            {/* Time Display */}
            <div
              className="absolute top-[178px] left-[60px] right-[20px] flex justify-between text-[10px] text-[rgba(74,39,138,0.6)]"
              style={{ fontFamily: "'Pixelify Sans', sans-serif" }}
            >
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            {/* Controls */}
            <div className="absolute bottom-[10px] left-1/2 -translate-x-1/2 flex items-center justify-center gap-[24px]">
              <button
                onClick={handlePrev}
                className="size-[20px] cursor-pointer hover:opacity-70 active:scale-90 transition-all bg-transparent border-none p-0 flex items-center justify-center"
                style={noDragRegion}
                title="Previous"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d={svgPaths.paf991f0} fill="rgba(74,39,138,0.5)" />
                </svg>
              </button>
              <button
                onClick={togglePlayPause}
                className="size-[20px] cursor-pointer hover:opacity-70 active:scale-90 transition-all bg-transparent border-none p-0 flex items-center justify-center"
                style={noDragRegion}
                title={isPlaying ? "Pause" : "Play"}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d={isPlaying ? svgPaths.p32cfe900 : svgPaths.p23bf1780} fill="rgba(74,39,138,0.65)" />
                </svg>
              </button>
              <button
                onClick={handleNext}
                className="size-[20px] cursor-pointer hover:opacity-70 active:scale-90 transition-all bg-transparent border-none p-0 flex items-center justify-center"
                style={noDragRegion}
                title="Next"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ transform: "scaleY(-1) rotate(180deg)" }}>
                  <path d={svgPaths.paf991f0} fill="rgba(74,39,138,0.5)" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes vinylSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
