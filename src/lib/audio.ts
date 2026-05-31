// Premium Web Audio API Sound Synthesizer Engine
// No external assets required, robust browser-native chimes & micro-tones.

let audioCtx: AudioContext | null = null;
let globalMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  
  // Resume context if suspended (browser security autoplay policies)
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

export function setAudioMuted(muted: boolean) {
  globalMuted = muted;
  // Try to resume or establish context on toggle
  getAudioContext();
}

export function isAudioMuted(): boolean {
  return globalMuted;
}

// Simple synthesizer tone player with soft gain envelope to prevent clicking
function playTone(freqStart: number, freqEnd: number, duration: number, type: OscillatorType = "sine", gainVal = 0.22) {
  if (globalMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
    
    if (freqStart !== freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
    }

    // Smooth envelope: rapid attack, linear decay to zero
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (error) {
    console.warn("Audio synthesis failed:", error);
  }
}

// 1. playTick: A quick, crisp organic tick sound for default page step updates
export function playTick() {
  playTone(850, 850, 0.03, "sine", 0.15);
}

// 2. playSwipe: A pleasant swooshing slide tone representing swaps or value shifts
export function playSwipe() {
  playTone(350, 680, 0.18, "triangle", 0.18);
}

// 3. playSuccess: A gorgeous arpeggiating major chord chime (C5 -> E5 -> G5 -> C6)
export function playSuccess() {
  if (globalMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  const duration = 0.25;

  notes.forEach((freq, idx) => {
    const playTime = ctx.currentTime + idx * 0.075;
    try {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, playTime);

      gainNode.gain.setValueAtTime(0, playTime);
      gainNode.gain.linearRampToValueAtTime(0.16, playTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, playTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(playTime);
      osc.stop(playTime + duration);
    } catch (e) {
      // Swallowing arpeggio fail cases
    }
  });
}

// 4. playEviction: A soft descending slide tone representing cache removals
export function playEviction() {
  playTone(320, 110, 0.28, "sine", 0.20);
}
