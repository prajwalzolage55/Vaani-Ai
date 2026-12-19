"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseAudioRecorderResult {
  isRecording: boolean;
  elapsed: string;
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: string | null;
  clearError: () => void;
  toggleRecording: () => Promise<Blob | null>;
  resetRecording: () => void;
}

export function useAudioRecorder(): UseAudioRecorderResult {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState("0.0s");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef<number>(0);
  const urlRef = useRef<string | null>(null);

  const stopTracks = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopTracks();
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }
    };
  }, [stopTracks]);

  const resetRecording = useCallback(() => {
    stopTracks();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    mediaRecorderRef.current = null;
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setIsRecording(false);
    setElapsed("0.0s");
    setAudioBlob(null);
    setAudioUrl(null);
    setError(null);
  }, [stopTracks]);

  const toggleRecording = useCallback(async (): Promise<Blob | null> => {
    if (!isRecording) {
      setError(null);
      chunksRef.current = [];
      secondsRef.current = 0;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Your browser does not support audio recording. Please use modern Chrome, Edge, or Firefox.");
        return null;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            channelCount: 1,
            sampleRate: 16000,
          },
        });
      } catch (err) {
        const name = (err as { name?: string })?.name || "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setError("Microphone permission was denied. Please allow microphone permissions in your browser URL bar.");
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setError("No microphone hardware found on your system. Please use Try Sample Audio below.");
        } else {
          setError("Microphone access denied.");
        }
        return null;
      }

      streamRef.current = stream;
      let mimeType = "audio/webm;codecs=opus";
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      }

      try {
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };
        mediaRecorderRef.current = recorder;
        recorder.start(100);
        setIsRecording(true);
        setAudioBlob(null);
        setElapsed("0.0s");

        timerRef.current = setInterval(() => {
          secondsRef.current += 0.1;
          setElapsed(`${secondsRef.current.toFixed(1)}s`);
        }, 100);
      } catch {
        stopTracks();
        setError("Could not initialize audio recorder.");
      }
      return null;
    } else {
      const recorder = mediaRecorderRef.current;
      stopTracks();
      setIsRecording(false);

      if (!recorder) return null;

      const blob = await new Promise<Blob | null>((resolve) => {
        recorder.onstop = () => {
          const raw = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          resolve(raw.size > 0 ? raw : null);
        };
        if (recorder.state === "inactive") {
          resolve(null);
        } else {
          recorder.stop();
        }
      });

      if (blob) {
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const nextUrl = URL.createObjectURL(blob);
        urlRef.current = nextUrl;
        setAudioBlob(blob);
        setAudioUrl(nextUrl);
      } else {
        setError("Recording was empty. Please try again and speak clearly into the microphone.");
      }
      return blob;
    }
  }, [isRecording, stopTracks]);

  return {
    isRecording,
    elapsed,
    audioBlob,
    audioUrl,
    error,
    clearError: () => setError(null),
    toggleRecording,
    resetRecording,
  };
}
