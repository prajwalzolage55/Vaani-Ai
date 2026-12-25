"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { VaaniApi } from "@/lib/api";
import { speakTextInLanguage } from "@/lib/speech";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import type {
  TranslateResponse,
  TranslateSttResponse,
  TranslateTtsResponse,
  TranslationHistoryItem,
  TranslatorOptionsResponse,
} from "@/types/vaani";

const SOURCE_LANG_OPTIONS = [
  { id: "auto", label: "Auto" },
  { id: "english", label: "English" },
  { id: "hindi", label: "हिन्दी" },
  { id: "marathi", label: "मराठी" },
  { id: "sanskrit", label: "संस्कृतम्" },
] as const;

const TARGET_LANG_OPTIONS = [
  { id: "sanskrit", label: "संस्कृतम्" },
  { id: "english", label: "English" },
  { id: "hindi", label: "हिन्दी" },
  { id: "marathi", label: "मराठी" },
] as const;

const SAMPLE_PHRASES = [
  { text: "Knowledge gives humility.", source: "english", target: "sanskrit" },
  { text: "विद्या ददाति विनयम्।", source: "sanskrit", target: "english" },
  { text: "सत्यमेव जयते।", source: "sanskrit", target: "hindi" },
  { text: "अहं संस्कृतं पठामि।", source: "sanskrit", target: "marathi" },
  { text: "मी आज संस्कृत शिकत आहे.", source: "marathi", target: "sanskrit" },
  { text: "मैं संस्कृत सीख रहा हूँ।", source: "hindi", target: "sanskrit" },
];

export default function TranslatorPage() {
  const { getIdToken } = useAuth();
  const { showToast } = useToast();
  const recorder = useAudioRecorder();

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const clientTtsCacheRef = useRef<Map<string, string>>(new Map());
  const sampleIdxRef = useRef(0);

  const [options, setOptions] = useState<TranslatorOptionsResponse | null>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [sourceLang, setSourceLang] = useState<string>("auto");
  const [targetLang, setTargetLang] = useState<string>("sanskrit");
  const [provider, setProvider] = useState<string>("groq");
  const [selectedModel, setSelectedModel] = useState<string>("llama-3.1-8b-instant");
  const [includeGrammar, setIncludeGrammar] = useState<boolean>(false);
  const [autoCorrect, setAutoCorrect] = useState<boolean>(true);

  const [inputText, setInputText] = useState<string>("");
  const [result, setResult] = useState<TranslateResponse | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [historySearch, setHistorySearch] = useState<string>("");
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);

  const [translating, setTranslating] = useState<boolean>(false);
  const [transcribing, setTranscribing] = useState<boolean>(false);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);

  const refreshHistory = useCallback(async () => {
    const token = await getIdToken();
    if (!token) return;
    const res = await VaaniApi.getTranslationHistory(token);
    setHistory(res?.history || []);
  }, [getIdToken]);

  useEffect(() => {
    let active = true;
    getIdToken()
      .then(async (token) => {
        if (!token || !active) return;
        const [optRes, histRes] = await Promise.all([
          VaaniApi.getTranslateOptions(token).catch(() => null),
          VaaniApi.getTranslationHistory(token).catch(() => null),
        ]);
        if (!active) return;
        if (optRes?.providers) {
          setOptions(optRes);
          const groq = optRes.providers.find((p: { id: string }) => p.id === "groq");
          const openrouter = optRes.providers.find((p: { id: string }) => p.id === "openrouter");
          const preferred = groq?.configured ? groq : (openrouter?.configured ? openrouter : (groq || openrouter || optRes.providers[0]));
          if (preferred?.id) setProvider(preferred.id);
          if (preferred?.default_model) setSelectedModel(preferred.default_model);
        }
        if (histRes?.history) {
          setHistory(histRes.history);
        }
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });

    return () => {
      active = false;
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
    };
  }, [getIdToken]);

  useEffect(() => {
    if (!confirmClearOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setConfirmClearOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmClearOpen]);

  const activeProviderObj = useMemo(
    () => options?.providers.find((p) => p.id === provider),
    [options, provider]
  );

  const availableModels = useMemo(() => activeProviderObj?.models || [], [activeProviderObj]);

  function handleProviderChange(nextProvider: string) {
    setProvider(nextProvider);
    const found = options?.providers.find((p) => p.id === nextProvider);
    if (found?.default_model) {
      setSelectedModel(found.default_model);
    }
  }

  function handleSelectSourceLang(nextSrc: string) {
    setSourceLang(nextSrc);
    if (nextSrc !== "auto" && nextSrc === targetLang) {
      setTargetLang(nextSrc === "sanskrit" ? "english" : "sanskrit");
    }
  }

  function handleSelectTargetLang(nextTarget: string) {
    setTargetLang(nextTarget);
    if (sourceLang !== "auto" && sourceLang === nextTarget) {
      setSourceLang(nextTarget === "sanskrit" ? "auto" : "sanskrit");
    }
  }

  function handleSwapLanguages() {
    const resolvedSource =
      sourceLang === "auto"
        ? result?.detected_language || (targetLang === "sanskrit" ? "english" : "sanskrit")
        : sourceLang;
    const prevTarget = targetLang;
    const nextSource = prevTarget;
    const nextTarget = resolvedSource === prevTarget ? (prevTarget === "sanskrit" ? "english" : "sanskrit") : resolvedSource;

    setSourceLang(nextSource);
    setTargetLang(nextTarget);

    const outText = result?.translated_text || result?.sanskrit_text;
    if (outText) {
      setInputText(outText);
      setResult(null);
      setCopied(false);
    }
  }

  async function runTranslate(
    overrideText?: string,
    overrideSource?: string,
    overrideTarget?: string,
    forceDemo = false,
    overrideAutoCorrect?: boolean,
    overrideIncludeGrammar?: boolean
  ) {
    const cleanText = (overrideText ?? inputText).trim();
    if (!cleanText) {
      setErrorBanner("Type or speak text in English, Hindi, Marathi, or Sanskrit first.");
      return;
    }

    const effTarget = overrideTarget ?? targetLang;
    let effSource = overrideSource ?? sourceLang;
    if (effSource !== "auto" && effSource === effTarget) {
      effSource = effTarget === "sanskrit" ? "auto" : "sanskrit";
      setSourceLang(effSource);
    }

    const effIncludeGrammar = overrideIncludeGrammar ?? includeGrammar;

    setErrorBanner(null);
    setTranslating(true);
    setCopied(false);

    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const data: TranslateResponse = await VaaniApi.translateText(token, {
        text: cleanText,
        source_language: effSource,
        target_language: effTarget,
        provider,
        model: selectedModel || undefined,
        include_grammar: effIncludeGrammar,
        auto_correct: overrideAutoCorrect ?? autoCorrect,
        save_history: true,
        force_demo: forceDemo,
      });

      setResult(data);
      refreshHistory().catch(() => {});
    } catch (err) {
      const msg = (err as Error).message || "Translation failed. Please try again.";
      setErrorBanner(msg);
      showToast(msg, "error");
    } finally {
      setTranslating(false);
    }
  }

  async function handleVoiceTranscribe(blob: Blob | null, useDemo = false) {
    if (!useDemo && !blob) {
      setErrorBanner("No audio recorded. Click Speak or try a sample phrase.");
      return;
    }
    setErrorBanner(null);
    setTranscribing(true);

    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const formData = new FormData();
      formData.append("source_language", sourceLang);
      if (useDemo) {
        formData.append("force_demo", "true");
        formData.append("sample_index", String(sampleIdxRef.current));
      } else if (blob) {
        formData.append("audio", blob, "speech_input.webm");
      }

      const stt: TranslateSttResponse = await VaaniApi.translateStt(token, formData);
      setInputText(stt.text);
      const detected = stt.detected_language || sourceLang;

      let nextTarget = targetLang;
      if (detected === "sanskrit" && targetLang === "sanskrit") {
        nextTarget = "english";
        setTargetLang(nextTarget);
      } else if (detected !== "sanskrit" && targetLang === detected) {
        nextTarget = "sanskrit";
        setTargetLang(nextTarget);
      }

      if (sourceLang === "auto" && detected) {
        showToast(`Detected ${detected} speech — translating to ${nextTarget}...`, "info");
      }
      await runTranslate(stt.text, detected, nextTarget, Boolean(stt.demo_mode));
    } catch (err) {
      const msg = (err as Error).message || "Speech recognition failed.";
      setErrorBanner(msg);
      showToast(msg, "error");
    } finally {
      setTranscribing(false);
    }
  }

  async function handleToggleRecording() {
    if (recorder.isRecording) {
      const recordedBlob = await recorder.toggleRecording();
      if (recordedBlob) {
        await handleVoiceTranscribe(recordedBlob, false);
      }
    } else {
      setErrorBanner(null);
      await recorder.toggleRecording();
    }
  }

  async function handleTrySample() {
    const sample = SAMPLE_PHRASES[sampleIdxRef.current % SAMPLE_PHRASES.length];
    sampleIdxRef.current += 1;
    setInputText(sample.text);
    setSourceLang(sample.source);
    setTargetLang(sample.target);
    await runTranslate(sample.text, sample.source, sample.target, false);
  }

  async function handleSpeakOutput(textOverride?: string, langOverride?: string) {
    const targetText = (textOverride ?? result?.translated_text ?? result?.sanskrit_text ?? "").trim();
    const outLang = (langOverride ?? result?.target_language ?? targetLang).toLowerCase();
    if (!targetText) return;

    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }

    const cacheKey = `${outLang}|${targetText}`;
    const cachedSrc = clientTtsCacheRef.current.get(cacheKey);
    if (cachedSrc) {
      setSpeaking(true);
      const audio = new Audio(cachedSrc);
      audioElRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => setSpeaking(false);
      audio.play().catch(() => {
        setSpeaking(false);
        speakTextInLanguage(targetText, outLang, { onEnd: () => setSpeaking(false) });
      });
      return;
    }

    setSpeaking(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");
      const tts: TranslateTtsResponse = await VaaniApi.translateTts(token, targetText, outLang);

      if (tts.audio_base64 && tts.mime_type) {
        const src = `data:${tts.mime_type};base64,${tts.audio_base64}`;
        clientTtsCacheRef.current.set(cacheKey, src);
        const audio = new Audio(src);
        audioElRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
        return;
      }

      speakTextInLanguage(targetText, outLang, {
        onNoVoice: () =>
          showToast(tts.message || "Using browser voice playback.", "info"),
        onEnd: () => setSpeaking(false),
      });
    } catch {
      speakTextInLanguage(targetText, outLang, { onEnd: () => setSpeaking(false) });
    }
  }

  async function handleCopy() {
    const outText = result?.translated_text || result?.sanskrit_text;
    if (!outText) return;
    const textToCopy = result?.transliteration ? `${outText}\n(${result.transliteration})` : outText;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast("Translation copied.", "success");
    } catch {
      showToast("Could not access clipboard. Select and copy manually.", "error");
    }
  }

  async function handleShare() {
    const outText = result?.translated_text || result?.sanskrit_text;
    if (!outText || !result) return;
    const outLangLabel = result.target_language || targetLang;
    const shareBody = [
      result.source_text,
      `${outLangLabel.toUpperCase()}: ${outText}`,
      result.transliteration ? `IAST: ${result.transliteration}` : "",
      "— VaaniAI",
    ]
      .filter(Boolean)
      .join("\n");

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "VaaniAI Translation", text: shareBody });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareBody);
      showToast("Shareable translation copied to clipboard.", "success");
    } catch {
      showToast("Share is unavailable in this browser.", "info");
    }
  }

  function handleClear() {
    setInputText("");
    setResult(null);
    setCopied(false);
    setErrorBanner(null);
    recorder.resetRecording();
  }

  function handleLoadHistoryItem(item: TranslationHistoryItem) {
    setInputText(item.source_text);
    const histTarget = item.target_language || "sanskrit";
    setTargetLang(histTarget);
    if (item.source_language) setSourceLang(item.source_language);
    setResult({
      success: true,
      translation_id: item._id,
      source_text: item.source_text,
      source_language: item.source_language,
      target_language: histTarget,
      detected_language: item.detected_language,
      translated_text: item.translated_text || item.sanskrit_text,
      sanskrit_text: item.sanskrit_text,
      transliteration: item.transliteration,
      word_meanings: item.word_meanings || [],
      grammar_note: item.grammar_note || "",
      provider: item.provider || "openrouter",
      model: item.model || "",
      demo_mode: item.demo_mode,
      cached: false,
    });
    setErrorBanner(null);
    setCopied(false);
  }

  async function handleDeleteHistoryItem(id: string) {
    try {
      const token = await getIdToken();
      if (!token) return;
      await VaaniApi.deleteTranslationItem(token, id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      showToast("Removed from history.", "info");
    } catch (err) {
      showToast((err as Error).message || "Could not delete record.", "error");
    }
  }

  async function handleClearAllHistory() {
    try {
      const token = await getIdToken();
      if (!token) return;
      await VaaniApi.clearTranslationHistory(token);
      setHistory([]);
      setConfirmClearOpen(false);
      showToast("Translation history cleared.", "success");
    } catch (err) {
      showToast((err as Error).message || "Could not clear history.", "error");
    }
  }

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) => {
      const out = (item.translated_text || item.sanskrit_text || "").toLowerCase();
      return (
        item.source_text.toLowerCase().includes(q) ||
        out.includes(q) ||
        (item.detected_language || "").toLowerCase().includes(q) ||
        (item.target_language || "").toLowerCase().includes(q)
      );
    });
  }, [history, historySearch]);

  const activeError = errorBanner || recorder.error;
  const activeEngineLabel = activeProviderObj?.name.split("(")[0].trim() || "OpenRouter";
  const outputText = result?.translated_text || result?.sanskrit_text || "";
  const effectiveOutLang = (result?.target_language || targetLang).toLowerCase();
  const outputIsDevanagari = effectiveOutLang !== "english";
  const involvesSanskrit =
    sourceLang === "sanskrit" || targetLang === "sanskrit" || result?.detected_language === "sanskrit";

  return (
    <>
      {/* Clean Page Header */}
      <div className="page-header" style={{ marginBottom: "1.25rem" }}>
        <div>
          <h1 className="ui-title" style={{ fontSize: "1.75rem", marginBottom: "0.2rem" }}>
            Sanskrit Translator
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
            Translate Sanskrit words or shlokas to and from English, Hindi, and Marathi.
          </p>
        </div>

        <button
          type="button"
          id="btn-translator-settings"
          className="ui-btn ui-btn-secondary ui-btn-sm"
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((prev) => !prev)}
        >
          Engine: {activeEngineLabel}
        </button>
      </div>

      {/* Collapsible Engine Drawer */}
      {settingsOpen && (
        <div className="ui-card" style={{ marginBottom: "1.1rem", padding: "1rem 1.25rem", display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <label htmlFor="translator-provider-select" style={{ fontSize: "0.82rem", fontWeight: 600 }}>Provider</label>
            <select
              id="translator-provider-select"
              className="ui-select"
              style={{ width: "auto", minHeight: "34px", padding: "0.3rem 0.7rem", fontSize: "0.82rem" }}
              value={provider}
              onChange={(e) => handleProviderChange(e.target.value)}
            >
              {(options?.providers || [{ id: "openrouter", name: "OpenRouter", configured: false, optional: false }]).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {availableModels.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <label htmlFor="translator-model-select" style={{ fontSize: "0.82rem", fontWeight: 600 }}>Model</label>
              <select
                id="translator-model-select"
                className="ui-select"
                style={{ width: "auto", minHeight: "34px", padding: "0.3rem 0.7rem", fontSize: "0.82rem" }}
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {availableModels.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginLeft: "auto" }}>
            Speech: Groq Whisper • Voice: {options?.tts.bhashini_configured ? "Bhashini TTS" : "Browser Speech"}
          </div>
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="ui-alert ui-alert-error"
          style={{
            marginBottom: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <span>{activeError}</span>
          {errorBanner && inputText.trim() && (
            <button
              type="button"
              className="ui-btn ui-btn-secondary ui-btn-sm"
              disabled={translating}
              onClick={() => {
                setErrorBanner(null);
                void runTranslate();
              }}
            >
              {translating ? "Retrying..." : "Retry"}
            </button>
          )}
        </div>
      )}

      {/* Split Translator Card */}
      <div className="tr-card">
        <div className="tr-card-head">
          <div className="ui-segmented" role="group" aria-label="Source language">
            {SOURCE_LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`ui-seg-btn ${sourceLang === opt.id ? "active" : ""}`}
                onClick={() => handleSelectSourceLang(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            id="btn-translator-swap"
            className="ui-btn ui-btn-secondary ui-btn-sm"
            aria-label="Swap languages"
            onClick={handleSwapLanguages}
          >
            ⇄
          </button>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
            <div className="ui-segmented" role="group" aria-label="Target language">
              {TARGET_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`ui-seg-btn ${targetLang === opt.id ? "active" : ""}`}
                  onClick={() => handleSelectTargetLang(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)", cursor: "pointer" }}>
              <input type="checkbox" checked={autoCorrect} onChange={(e) => setAutoCorrect(e.target.checked)} />
              <span>Auto-Correct</span>
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)", cursor: "pointer" }}>
              <input type="checkbox" checked={includeGrammar} onChange={(e) => setIncludeGrammar(e.target.checked)} />
              <span>Meanings</span>
            </label>
          </div>
        </div>

        <div className="tr-panes">
          {/* Input Pane */}
          <div className="tr-pane">
            <div style={{ position: "relative" }}>
              <textarea
                id="translator-input"
                aria-label="Enter text or Sanskrit shloka to translate"
                className="tr-textarea"
                placeholder={
                  sourceLang === "sanskrit"
                    ? "Type or paste a Sanskrit word, sentence, or shloka..."
                    : "Type in English, Hindi, Marathi, or Sanskrit..."
                }
                maxLength={1500}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    void runTranslate();
                  }
                }}
              />
              {inputText && (
                <button
                  type="button"
                  id="btn-translator-clear"
                  aria-label="Clear text"
                  onClick={handleClear}
                  style={{
                    position: "absolute",
                    top: "2px",
                    right: "2px",
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    border: "none",
                    background: "var(--bg-muted)",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginTop: "0.85rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <button
                  type="button"
                  id="btn-translator-mic"
                  className={`ui-btn ui-btn-sm ${recorder.isRecording ? "ui-btn-danger" : "ui-btn-secondary"}`}
                  disabled={transcribing || translating}
                  onClick={handleToggleRecording}
                >
                  {recorder.isRecording ? `Stop (${recorder.elapsed})` : transcribing ? "Listening..." : "Speak"}
                </button>

                <button
                  type="button"
                  id="btn-translator-sample"
                  className="ui-btn ui-btn-ghost ui-btn-sm"
                  disabled={transcribing || translating || recorder.isRecording}
                  onClick={handleTrySample}
                >
                  Sample
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{inputText.length}/1500</span>
                <button
                  type="button"
                  id="btn-translator-submit"
                  className="ui-btn ui-btn-primary ui-btn-sm"
                  disabled={translating || transcribing || !inputText.trim()}
                  onClick={() => runTranslate()}
                >
                  {translating ? "Translating..." : "Translate"}
                </button>
              </div>
            </div>
          </div>

          {/* Output Pane */}
          <div className="tr-pane" aria-live="polite">
            <div id="translator-output-box">
              {translating ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <div className="tr-shimmer" style={{ width: "82%" }} />
                  <div className="tr-shimmer" style={{ width: "55%" }} />
                </div>
              ) : outputText ? (
                <>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.65rem" }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.18rem 0.6rem", borderRadius: "999px", background: "var(--accent-soft)", color: "var(--accent)" }}>
                      {result?.detected_language || sourceLang} → {effectiveOutLang}
                    </span>
                    {result?.was_corrected && (
                      <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.18rem 0.6rem", borderRadius: "999px", background: "var(--warning-bg)", color: "var(--warning)" }}>
                        Auto-Corrected
                      </span>
                    )}
                  </div>

                  {result?.was_corrected && result?.corrected_source && (
                    <div id="translator-autocorrect-bar" className="ui-alert ui-alert-info" style={{ marginBottom: "0.75rem", padding: "0.6rem 0.85rem", fontSize: "0.82rem" }}>
                      <strong>Translated as:</strong> {result.corrected_source}{" "}
                      <button
                        type="button"
                        onClick={() => setInputText(result.corrected_source || inputText)}
                        style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 600, cursor: "pointer", marginLeft: "0.4rem" }}
                      >
                        Apply
                      </button>
                    </div>
                  )}

                  <div
                    className="tr-output-text"
                    id="translator-output-deva"
                    style={outputIsDevanagari ? undefined : { fontFamily: "var(--font-ui)", fontSize: "1.25rem", fontWeight: 500 }}
                  >
                    {outputText}
                  </div>
                  {result?.transliteration && (
                    <div id="translator-output-iast" style={{ fontSize: "0.88rem", color: "var(--text-secondary)", fontStyle: "italic", marginTop: "0.4rem" }}>
                      {result.transliteration}
                    </div>
                  )}
                  {result?.provider && (
                    <div
                      id="translator-provider-badge"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        marginTop: "0.6rem",
                        padding: "0.2rem 0.6rem",
                        borderRadius: "999px",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        background: "var(--bg-muted)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span>
                        {result.provider === provider ? `Via ${result.provider}` : `Via ${result.provider} (fallback)`}
                      </span>
                      {result.model && <span style={{ color: "var(--text-muted)" }}>· {result.model}</span>}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ color: "var(--text-muted)", fontSize: "0.92rem", paddingTop: "1rem" }}>
                  Translation and spoken playback will appear here.
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginTop: "1rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "0.45rem" }}>
                <button type="button" id="btn-translator-speak" className="ui-btn ui-btn-secondary ui-btn-sm" disabled={!outputText || speaking} onClick={() => handleSpeakOutput()}>
                  {speaking ? "Speaking..." : "Listen"}
                </button>
                <button type="button" id="btn-translator-copy" className="ui-btn ui-btn-secondary ui-btn-sm" disabled={!outputText} onClick={handleCopy}>
                  {copied ? "Copied" : "Copy"}
                </button>
                <button type="button" id="btn-translator-share" className="ui-btn ui-btn-secondary ui-btn-sm" disabled={!outputText} onClick={handleShare}>
                  Share
                </button>
              </div>
              {outputText && involvesSanskrit && (
                <Link href="/free" style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
                  Practice Speaking →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Word Meanings & Grammar (on demand) */}
      {result && !((result.word_meanings && result.word_meanings.length > 0) || result.grammar_note) && (
        <div style={{ marginBottom: "1rem" }}>
          <button
            type="button"
            className="ui-btn ui-btn-secondary ui-btn-sm"
            onClick={() => { void runTranslate(undefined, undefined, undefined, false, undefined, true); }}
            disabled={translating || !inputText.trim()}
          >
            Show Word Meanings & Grammar
          </button>
        </div>
      )}

      {result && ((result.word_meanings && result.word_meanings.length > 0) || result.grammar_note) && (
        <section className="ui-card" style={{ marginBottom: "1.5rem" }} aria-label="Word Meanings and Grammar">
          <h2 className="ui-title" style={{ fontSize: "1.08rem", marginBottom: "0.65rem" }}>
            Word Meanings &amp; Grammar
          </h2>
          {result.grammar_note && (
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginBottom: "0.9rem" }}>{result.grammar_note}</p>
          )}
          {result.word_meanings && result.word_meanings.length > 0 && (
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Word</th>
                    <th>Meaning</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {result.word_meanings.map((wm, idx) => (
                    <tr key={`${wm.word}-${idx}`}>
                      <td className="deva-text" style={{ fontWeight: 500, fontSize: "1.02rem" }}>{wm.word}</td>
                      <td>{wm.meaning}</td>
                      <td style={{ color: "var(--text-muted)" }}>{wm.role || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* History Card */}
      <section className="ui-card" aria-label="Translation History">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.08rem" }}>Recent Translations</h2>
          {history.length > 0 && (
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="search"
                placeholder="Filter saved..."
                aria-label="Search translation history"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                className="ui-input"
                style={{ width: "180px", minHeight: "34px", fontSize: "0.82rem" }}
              />
              <button type="button" className="ui-btn ui-btn-danger ui-btn-sm" onClick={() => setConfirmClearOpen(true)}>
                Clear All
              </button>
            </div>
          )}
        </div>

        {loadingHistory ? (
          <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>Loading...</div>
        ) : filteredHistory.length === 0 ? (
          <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
            {history.length === 0 ? "Saved translations will appear here." : "No matching translations found."}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {filteredHistory.map((item) => {
              const rowOut = item.translated_text || item.sanskrit_text;
              const rowTarget = item.target_language || "sanskrit";
              return (
                <div
                  key={item._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    padding: "0.75rem 0.9rem",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border-hairline)",
                    background: "var(--bg-subtle)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadHistoryItem(item)}
                    style={{ border: "none", background: "transparent", textAlign: "left", cursor: "pointer", flex: 1, minWidth: 0 }}
                  >
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {item.detected_language || item.source_language} → {rowTarget} • {item.source_text}
                    </div>
                    <div className="deva-text" style={{ fontSize: "1.02rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "0.15rem" }}>
                      {rowOut}
                    </div>
                  </button>
                  <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
                    <button type="button" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={() => handleSpeakOutput(rowOut, rowTarget)}>
                      Listen
                    </button>
                    <button type="button" className="ui-btn ui-btn-danger ui-btn-sm" onClick={() => handleDeleteHistoryItem(item._id)}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {confirmClearOpen && (
        <div
          className="ui-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmClearOpen(false);
          }}
        >
          <div className="ui-modal-card" style={{ maxWidth: "410px" }}>
            <h3 className="ui-title" style={{ fontSize: "1.15rem", marginBottom: "0.45rem" }}>Clear Translation History?</h3>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem", marginBottom: "1.25rem" }}>
              This will permanently delete all saved translations.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button type="button" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={() => setConfirmClearOpen(false)}>
                Cancel
              </button>
              <button type="button" className="ui-btn ui-btn-danger ui-btn-sm" onClick={handleClearAllHistory}>
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
