/**
 * Browser Text-to-Speech, Reference Playback & Vedic Tone Helper for VaaniAI.
 * Selects Sanskrit (sa-IN) or Hindi (hi-IN) voices when available.
 */

export function playVedicTone(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(261.63, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // AudioContext blocked or unavailable
  }
}

export function pickIndianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
  if (!voices.length) return null;

  return (
    voices.find((v) => /^sa(-|_|$)/i.test(v.lang)) ||
    voices.find((v) => /^hi(-|_|$)/i.test(v.lang)) ||
    voices.find((v) => /sanskrit|hindi|india/i.test(v.name || "")) ||
    null
  );
}

export function speakSanskritText(
  text: string,
  options?: {
    rate?: number;
    onNoVoice?: () => void;
    onEnd?: () => void;
  }
): void {
  if (typeof window === "undefined" || !text) {
    options?.onEnd?.();
    return;
  }

  if (!("speechSynthesis" in window)) {
    playVedicTone();
    options?.onNoVoice?.();
    options?.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const cleanText = text.replace(/\bvs\b/gi, " , ").trim();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  const voice = pickIndianVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "hi-IN";
    options?.onNoVoice?.();
  }

  utterance.rate = options?.rate ?? 0.78;
  utterance.pitch = 1.0;
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();

  window.speechSynthesis.speak(utterance);
}

export function playReferenceAudio(
  text: string,
  audioUrl?: string,
  options?: {
    onNoVoice?: () => void;
    onEnd?: () => void;
  }
): void {
  if (typeof window === "undefined") return;

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.onended = () => options?.onEnd?.();
    audio.play().catch(() => {
      speakSanskritText(text, options);
    });
    return;
  }

  speakSanskritText(text, options);
}

export function speakTextInLanguage(
  text: string,
  language: string,
  options?: {
    rate?: number;
    onNoVoice?: () => void;
    onEnd?: () => void;
  }
): void {
  const norm = (language || "sanskrit").toLowerCase();
  if (norm === "sanskrit" || norm === "sa") {
    speakSanskritText(text, options);
    return;
  }
  if (typeof window === "undefined" || !text) {
    options?.onEnd?.();
    return;
  }
  if (!("speechSynthesis" in window)) {
    playVedicTone();
    options?.onNoVoice?.();
    options?.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.trim());
  const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
  let chosen: SpeechSynthesisVoice | null = null;
  let fallbackLang = "en-IN";

  if (norm === "hindi" || norm === "hi") {
    fallbackLang = "hi-IN";
    chosen =
      voices.find((v) => /^hi(-|_|$)/i.test(v.lang)) ||
      voices.find((v) => /hindi/i.test(v.name || "")) ||
      null;
  } else if (norm === "marathi" || norm === "mr") {
    fallbackLang = "mr-IN";
    chosen =
      voices.find((v) => /^mr(-|_|$)/i.test(v.lang)) ||
      voices.find((v) => /marathi/i.test(v.name || "")) ||
      voices.find((v) => /^hi(-|_|$)/i.test(v.lang)) ||
      null;
  } else {
    fallbackLang = "en-US";
    chosen =
      voices.find((v) => /^en-(IN|US|GB)/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;
  }

  if (chosen) {
    utterance.voice = chosen;
    utterance.lang = chosen.lang;
  } else {
    utterance.lang = fallbackLang;
    options?.onNoVoice?.();
  }

  utterance.rate = options?.rate ?? (norm === "english" ? 0.95 : 0.85);
  utterance.pitch = 1.0;
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();
  window.speechSynthesis.speak(utterance);
}
