"use client";

import React, { useState } from "react";

interface QuizOption {
  id: string;
  labelPrefix: string;
  symbol: string;
  romanHint: string;
  placeLabel: string;
  isCorrect: boolean;
  explanation: string;
}

const QUIZ_OPTIONS: QuizOption[] = [
  {
    id: "a",
    labelPrefix: "A)",
    symbol: "त",
    romanHint: "(ta — Satya)",
    placeLabel: "Teeth • Dantya",
    isCorrect: false,
    explanation:
      "त (ta) is Dantya (दन्त्य - Dental). The tongue tip touches behind the upper front teeth per 'ऌतुलसानां दन्ताः'.",
  },
  {
    id: "b",
    labelPrefix: "B)",
    symbol: "ट",
    romanHint: "(ṭa — Ṭankāra)",
    placeLabel: "Roof Dome • Mūrdhanya",
    isCorrect: true,
    explanation:
      "Correct! ट (ṭa) is Mūrdhanya (मूर्धन्य - Retroflex). Per 'ऋटुरषाणां मूर्धा', the tongue tip curls back to tap the palatal dome.",
  },
  {
    id: "c",
    labelPrefix: "C)",
    symbol: "प",
    romanHint: "(pa — Padma)",
    placeLabel: "Lips • Oṣṭhya",
    isCorrect: false,
    explanation:
      "प (pa) is Oṣṭhya (ओष्ठ्य - Labial). Articulated cleanly with both lips touching per 'उपूपध्मानीयानामोष्ठौ'.",
  },
];

export default function MiniQuiz() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOption = QUIZ_OPTIONS.find((o) => o.id === selectedId) || null;

  return (
    <div className="ui-card">
      <h2 className="ui-title" style={{ fontSize: "1.25rem", marginBottom: "0.3rem" }}>
        Quick Phonetic Check
      </h2>
      <p className="ui-subtitle" style={{ fontSize: "0.86rem", marginBottom: "1.15rem" }}>
        Which letter requires curling the tongue tip backward to strike the roof of the palate?
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
        {QUIZ_OPTIONS.map((opt) => {
          let bg = "var(--bg-subtle)";
          let borderColor = "var(--border-hairline)";
          if (selectedOption) {
            if (opt.isCorrect) {
              bg = "var(--success-bg)";
              borderColor = "var(--success-border)";
            } else if (selectedOption.id === opt.id) {
              bg = "var(--danger-bg)";
              borderColor = "var(--danger-border)";
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(selectedOption)}
              onClick={() => setSelectedId(opt.id)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.75rem",
                padding: "0.8rem 1rem",
                borderRadius: "var(--radius-md)",
                border: `1px solid ${borderColor}`,
                background: bg,
                cursor: selectedOption ? "default" : "pointer",
                textAlign: "left",
                width: "100%",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem" }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>{opt.labelPrefix}</span>
                <strong className="deva-text" style={{ fontSize: "1.22rem", color: "var(--text-primary)" }}>
                  {opt.symbol}
                </strong>
                <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>{opt.romanHint}</span>
              </span>
              <span style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--text-muted)" }}>
                {opt.placeLabel}
              </span>
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div
          id="quiz-feedback"
          style={{
            marginTop: "1rem",
            padding: "0.9rem 1rem",
            borderRadius: "var(--radius-sm)",
            background: "var(--bg-subtle)",
            border: "1px solid var(--border-hairline)",
          }}
        >
          <div style={{ fontWeight: 700, fontSize: "0.88rem", color: selectedOption.isCorrect ? "var(--success)" : "var(--danger)", marginBottom: "0.25rem" }}>
            {selectedOption.isCorrect ? "Correct (साधु!)" : "Not quite"}
          </div>
          <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
            {selectedOption.explanation}
          </div>
          <button
            type="button"
            id="btn-reset-quiz"
            className="ui-btn ui-btn-secondary ui-btn-sm"
            style={{ marginTop: "0.7rem" }}
            onClick={() => setSelectedId(null)}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
