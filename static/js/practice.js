/**
 * Practice Page Controller for VaaniAI
 */

document.addEventListener("DOMContentLoaded", async () => {
  // Elements
  const itemListSelect = document.getElementById("item-select");
  const filterTypeBtns = document.querySelectorAll(".filter-type-btn");
  const targetDeva = document.getElementById("target-deva");
  const targetRoman = document.getElementById("target-roman");
  const targetMeaning = document.getElementById("target-meaning");
  const btnListen = document.getElementById("btn-listen");
  const btnRecord = document.getElementById("btn-record");
  const recordLabel = document.getElementById("record-label");
  const recTimer = document.getElementById("rec-timer");
  const audioPreview = document.getElementById("audio-preview");
  const previewPlayer = document.getElementById("preview-player");
  const btnAnalyze = document.getElementById("btn-analyze");
  const btnSampleDemo = document.getElementById("btn-sample-demo");
  const loadingOverlay = document.getElementById("loading-overlay");
  const loadingStep = document.getElementById("loading-step");
  const resultContainer = document.getElementById("result-container");
  const micErrorBanner = document.getElementById("mic-error-banner");
  const btnTryAgain = document.getElementById("btn-try-again");
  const btnNextItem = document.getElementById("btn-next-item");

  // State
  let allItems = [];      // full unfiltered list
  let filteredItems = [];  // filtered view
  let currentItemIndex = 0;
  let currentItem = null;
  let isRecording = false;
  let audioBlob = null;
  let currentFilter = "all";
  let currentAudioUrl = null; // track blob URL for cleanup

  // Preferences from localStorage or authenticated profile
  let userLang = localStorage.getItem("vaani_lang") || "sanskrit";
  let userLevel = localStorage.getItem("vaani_level") || "beginner";
  if (window.VaaniAuth && typeof window.VaaniAuth.waitForAuthReady === "function") {
    const authUser = await window.VaaniAuth.waitForAuthReady();
    if (authUser) {
      try {
        const profRes = await API.getProfile();
        if (profRes?.profile) {
          userLang = profRes.profile.preferred_language || userLang;
          userLevel = profRes.profile.level || userLevel;
        }
      } catch (e) {
        console.debug("Using local preferences:", e);
      }
    }
  }

  // 1. Initialize Sthāna Diagram
  if (typeof SthanaDiagram !== "undefined") {
    SthanaDiagram.init("sthana-diagram-container");
  }

  // 2. Fetch items from API with automatic fallback
  async function loadItems() {
    try {
      let data = await API.getItems(userLevel, userLang);
      allItems = data.items || [];

      // If selected level has no items in this language, try all levels in the same language first
      if (allItems.length === 0 && userLevel) {
        data = await API.getItems("", userLang);
        allItems = data.items || [];
      }

      // Final fallback to all items if language still has none
      if (allItems.length === 0) {
        data = await API.getItems("", "");
        allItems = data.items || [];
      }

      if (allItems.length > 0) {
        if (micErrorBanner) micErrorBanner.style.display = "none";
        applyFilter();
      } else {
        if (micErrorBanner) {
          micErrorBanner.textContent = "No practice items found for your selected language. Try switching language in your Profile or seeding the database.";
          micErrorBanner.style.display = "block";
        }
      }
    } catch (err) {
      console.error("Failed to load practice items:", err);
      if (micErrorBanner) {
        micErrorBanner.textContent = "Could not connect to backend server. Make sure the server is running.";
        micErrorBanner.style.display = "block";
      }
    }
  }

  function applyFilter() {
    if (currentFilter === "all") {
      filteredItems = [...allItems];
    } else {
      filteredItems = allItems.filter(item => item.type === currentFilter);
    }
    renderItemOptions();
    if (filteredItems.length > 0) {
      // Support preselection from Varṇamālā inspector (?symbol= or ?item_id=)
      const urlParams = new URLSearchParams(window.location.search);
      const symbolParam = urlParams.get("symbol");
      const itemIdParam = urlParams.get("item_id");
      let targetIdx = 0;
      if (symbolParam) {
        const found = filteredItems.findIndex(it => 
          it.text.includes(symbolParam) || 
          (it.phonetic_details && it.phonetic_details.some(p => p.symbol === symbolParam))
        );
        if (found !== -1) targetIdx = found;
      } else if (itemIdParam) {
        const found = filteredItems.findIndex(it => it._id === itemIdParam);
        if (found !== -1) targetIdx = found;
      }
      selectItem(targetIdx);
    }
  }

  function renderItemOptions() {
    if (!itemListSelect) return;
    itemListSelect.innerHTML = "";

    if (filteredItems.length === 0) {
      const opt = document.createElement("option");
      opt.textContent = "No items available in this category";
      itemListSelect.appendChild(opt);
      return;
    }

    filteredItems.forEach((item, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      const typeLabel = item.type === "shloka" ? "श्लोक" : item.type === "word" ? "शब्द" : "वर्ण";
      opt.textContent = `${item.text} — ${item.transliteration} [${typeLabel}]`;
      itemListSelect.appendChild(opt);
    });
  }

  function selectItem(index) {
    if (!filteredItems || filteredItems.length === 0) return;
    if (index < 0 || index >= filteredItems.length) index = 0;
    
    currentItemIndex = index;
    currentItem = filteredItems[index];

    // Update UI text
    if (targetDeva) targetDeva.textContent = currentItem.text;
    if (targetRoman) targetRoman.textContent = currentItem.transliteration;
    if (targetMeaning) targetMeaning.textContent = currentItem.meaning || "";

    // Sync select dropdown
    if (itemListSelect) itemListSelect.value = String(index);

    // Reset recording state and results
    resetRecordingState();
    if (resultContainer) resultContainer.classList.remove("active");

    // Highlight target primary Sthāna on mouth cross-section
    const primarySthana = currentItem.sthana_primary || "kanthya";
    if (typeof SthanaDiagram !== "undefined") {
      SthanaDiagram.highlight(primarySthana);
    }
  }

  function resetRecordingState() {
    isRecording = false;
    audioBlob = null;
    
    // Revoke previous blob URL to prevent memory leaks
    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }
    
    if (btnRecord) btnRecord.classList.remove("recording");
    if (recordLabel) recordLabel.textContent = "Record";
    if (recTimer) recTimer.textContent = "0.0s";
    if (audioPreview) audioPreview.style.display = "none";
    if (previewPlayer) previewPlayer.src = "";
    if (btnAnalyze) btnAnalyze.style.display = "none";
    if (micErrorBanner) micErrorBanner.style.display = "none";
  }

  // Dropdown change
  if (itemListSelect) {
    itemListSelect.addEventListener("change", (e) => {
      const idx = parseInt(e.target.value, 10);
      if (!isNaN(idx) && idx >= 0 && idx < filteredItems.length) {
        selectItem(idx);
      }
    });
  }

  // Category filter tabs
  filterTypeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterTypeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.type;
      applyFilter();
    });
  });

  // Reference Audio: Listen Button (uses Web Speech API TTS)
  if (btnListen) {
    btnListen.addEventListener("click", () => {
      if (!currentItem) return;
      btnListen.classList.add("btn-outline");
      btnListen.disabled = true;
      btnListen.innerHTML = `${Icons.speaker("ui-icon")} <span>Playing...</span>`;

      AudioService.playReference(currentItem.text, currentItem.audio_url, () => {
        btnListen.classList.remove("btn-outline");
        btnListen.disabled = false;
        btnListen.innerHTML = `${Icons.speaker("ui-icon")} <span>Listen Reference</span>`;
      });
    });
  }

  // Record Button
  if (btnRecord) {
    btnRecord.addEventListener("click", async () => {
      if (!isRecording) {
        if (micErrorBanner) micErrorBanner.style.display = "none";
        const started = await AudioService.startRecording(
          (timeStr) => {
            if (recTimer) recTimer.textContent = `${timeStr}s`;
          },
          (errorMsg) => {
            showMicError(errorMsg);
          }
        );

        if (started) {
          isRecording = true;
          btnRecord.classList.add("recording");
          if (recordLabel) recordLabel.textContent = "Stop";
          if (audioPreview) audioPreview.style.display = "none";
          if (btnAnalyze) btnAnalyze.style.display = "none";
        }
      } else {
        btnRecord.classList.remove("recording");
        if (recordLabel) recordLabel.textContent = "Record";
        isRecording = false;

        audioBlob = await AudioService.stopRecording();
        if (audioBlob && audioBlob.size > 0) {
          // Clean up old URL
          if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
          
          currentAudioUrl = URL.createObjectURL(audioBlob);
          if (previewPlayer) {
            previewPlayer.src = currentAudioUrl;
            previewPlayer.load(); // force reload
          }
          if (audioPreview) audioPreview.style.display = "block";
          if (btnAnalyze) btnAnalyze.style.display = "inline-flex";
        } else {
          showMicError("Recording was empty. Please try again and speak clearly into the microphone.");
        }
      }
    });
  }

  function showMicError(message) {
    if (!micErrorBanner) return;
    micErrorBanner.textContent = message;
    micErrorBanner.style.display = "block";
  }

  // Execution pipeline for pronunciation analysis
  async function executeAnalysis(forceDemo = false) {
    if (!currentItem) return;

    if (loadingOverlay) loadingOverlay.classList.add("active");
    if (loadingStep) loadingStep.textContent = forceDemo ? "Running sample pronunciation..." : "Capturing audio waveform...";

    setTimeout(() => {
      if (loadingStep) loadingStep.textContent = "Transcribing phonemes with Google Gemini...";
    }, 600);

    setTimeout(() => {
      if (loadingStep) loadingStep.textContent = "Consulting Pāṇinīya Śikṣā (Sthāna & Prayatna rules)...";
    }, 1500);

    try {
      const formData = new FormData();
      if (!forceDemo && audioBlob && audioBlob.size > 0) {
        formData.append("audio", audioBlob, "user_speech.webm");
      }
      if (forceDemo) {
        formData.append("force_demo", "true");
      }
      formData.append("item_id", currentItem._id);

      const result = await API.analyze(formData);
      renderResults(result);

    } catch (err) {
      console.error("Pronunciation analysis error:", err);
      showMicError(`Analysis failed: ${err.message}`);
    } finally {
      if (loadingOverlay) loadingOverlay.classList.remove("active");
    }
  }

  // Button clicks
  if (btnAnalyze) {
    btnAnalyze.addEventListener("click", () => executeAnalysis(false));
  }
  if (btnSampleDemo) {
    btnSampleDemo.addEventListener("click", () => executeAnalysis(true));
  }

  // Render Result Screen
  function renderResults(result) {
    if (!resultContainer) return;
    resultContainer.classList.add("active");
    resultContainer.scrollIntoView({ behavior: "smooth" });

    // 1. Score Badge
    const scoreVal = result.score || 0;
    const scoreNum = document.getElementById("res-score-num");
    const scoreCircle = document.getElementById("res-score-circle");
    if (scoreNum) scoreNum.textContent = scoreVal;

    if (scoreCircle) {
      scoreCircle.className = "score-badge-circle " + 
        (scoreVal >= 85 ? "score-perfect" : scoreVal >= 60 ? "score-mid" : "score-low");
    }

    // 2. Recognized text display ("What You Said")
    const recText = result.recognized_text || "";
    const recTranslit = result.recognized_transliteration || "";
    const compareWrap = document.getElementById("res-utterance-compare");
    const resTargetEl = document.getElementById("res-target-text");
    const resHeardEl = document.getElementById("res-heard-text");
    const resHeardTranslitEl = document.getElementById("res-heard-translit");
    if (compareWrap && resTargetEl && resHeardEl) {
      resTargetEl.textContent = currentItem?.text || result.target_item?.text || "--";
      resHeardEl.textContent = recText || "—";
      if (resHeardTranslitEl) {
        resHeardTranslitEl.textContent = recTranslit ? `(${recTranslit})` : "";
      }
      compareWrap.style.display = "grid";
    }

    // 3. Character Breakdown
    const charBoxContainer = document.getElementById("char-breakdown-container");
    if (charBoxContainer) {
      charBoxContainer.innerHTML = "";
      const charResults = result.char_results || [];
      charResults.forEach((cr) => {
        const box = document.createElement("div");
        box.className = `char-box deva-text ${cr.status === "correct" ? "char-correct" : cr.status === "error" ? "char-error" : ""}`;
        box.textContent = cr.char;

        if (cr.status === "error") {
          box.title = `Heard '${cr.heard}' instead of expected '${cr.char}'`;
        } else if (cr.status === "correct") {
          box.title = `Correctly articulated '${cr.char}'`;
        }

        // Clicking a character highlights its Sthana on the diagram
        box.style.cursor = "pointer";
        box.addEventListener("click", () => {
          const soundMeta = cr.feedback?.expected_meta;
          const sthanaKey = soundMeta?.sthana || cr.feedback?.expected_sthana;
          const sthanaLabel = soundMeta?.sthana_name || cr.feedback?.expected_sthana_name;
          if (sthanaKey && typeof SthanaDiagram !== "undefined") {
            SthanaDiagram.highlight(sthanaKey, sthanaLabel);
          }
        });

        charBoxContainer.appendChild(box);
      });
    }

    // 4. Shiksha Tips & Paninian Feedback
    const resTipContent = document.getElementById("res-tip-content");
    if (resTipContent) {
      resTipContent.textContent = result.tip || "Pronunciation analyzed successfully.";
    }

    // 5. Demo mode indicator (reuse single slot so repeated clicks never stack duplicates)
    const demoNoteEl = document.getElementById("practice-demo-note");
    if (demoNoteEl) {
      if (result.demo_mode) {
        demoNoteEl.innerHTML = `${Icons.bolt("ui-icon ui-icon-sm")} <span>Demo Mode — results are pre-computed for reliability</span>`;
        demoNoteEl.style.display = "flex";
      } else {
        demoNoteEl.style.display = "none";
        demoNoteEl.innerHTML = "";
      }
    }

    // 6. Error Details List (all dynamic text escaped to prevent XSS)
    const errorListContainer = document.getElementById("error-list-container");
    if (errorListContainer) {
      errorListContainer.innerHTML = "";
      const errors = result.errors || [];
      if (errors.length === 0) {
        errorListContainer.innerHTML = `
          <div class="sutra-banner" style="background: var(--status-clean-bg); border-left-color: var(--status-clean);">
            <div class="sutra-title" style="color: var(--status-clean); display: flex; align-items: center; gap: 0.35rem;">
              ${Icons.check("ui-icon ui-icon-sm")} <span>शुद्धोऽयं वर्णः (Accurate Pronunciation)</span>
            </div>
            <div class="sutra-text" style="color: #065F46;">All articulated sounds adhered accurately to Pāṇinian Sthāna and Prayatna. उत्कृष्टम्!</div>
          </div>
        `;
        if (typeof SthanaDiagram !== "undefined") {
          SthanaDiagram.highlight(currentItem.sthana_primary || "kanthya");
        }
      } else {
        errors.forEach((err, idx) => {
          const itemDiv = document.createElement("div");
          itemDiv.className = "error-item";
          const safeExp = escapeHtml(err.expected_char || "?");
          const safeHrd = escapeHtml(err.heard_char || "?");
          const safeDiff = escapeHtml(err.difference_summary || "Phonetic Deviation");
          const safeTip = escapeHtml(err.corrective_tip || "");
          const safeSutra = escapeHtml(err.expected_sutra || "");

          itemDiv.innerHTML = `
            <div class="error-title">
              <span class="deva-text" style="display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>दोष ${idx + 1}:</span> <strong>${safeExp}</strong> ${Icons.arrowRight("ui-icon ui-icon-sm")} <strong>${safeHrd}</strong>
              </span>
              <span class="badge-demo" style="background: var(--status-error-bg); color: var(--status-error); border-color: var(--status-error-border);">
                ${safeDiff}
              </span>
            </div>
            <div class="error-sub">${safeTip}</div>
            ${safeSutra ? `
              <div style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--accent-gold-dark); font-weight: 700; display: flex; align-items: center; gap: 0.35rem;">
                ${Icons.book("ui-icon ui-icon-sm")} <span>पाणिनिसूत्रम्:</span> <span class="deva-text" style="color: var(--text-primary);">${safeSutra}</span>
              </div>
            ` : ""}
          `;
          
          // Click error item to show comparison on Sthāna Diagram
          itemDiv.style.cursor = "pointer";
          itemDiv.addEventListener("click", () => {
            if (err.expected_sthana && err.heard_sthana && typeof SthanaDiagram !== "undefined") {
              SthanaDiagram.compare(err.expected_sthana, err.heard_sthana);
            }
          });
          
          errorListContainer.appendChild(itemDiv);
        });

        // Show first error on the Sthāna Diagram comparison view!
        const firstErr = errors[0];
        if (firstErr.expected_sthana && firstErr.heard_sthana && typeof SthanaDiagram !== "undefined") {
          SthanaDiagram.compare(firstErr.expected_sthana, firstErr.heard_sthana);
        }
      }
    }
  }

  // Try Again Button
  if (btnTryAgain) {
    btnTryAgain.addEventListener("click", () => {
      resetRecordingState();
      if (resultContainer) resultContainer.classList.remove("active");
      if (currentItem && typeof SthanaDiagram !== "undefined") {
        SthanaDiagram.highlight(currentItem.sthana_primary || "kanthya");
      }
      if (targetDeva) {
        const y = targetDeva.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  }

  // Next Item Button
  if (btnNextItem) {
    btnNextItem.addEventListener("click", () => {
      if (!filteredItems.length) return;
      const nextIdx = (currentItemIndex + 1) % filteredItems.length;
      selectItem(nextIdx);
      if (targetDeva) {
        const y = targetDeva.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    });
  }

  // Initial load
  await loadItems();
});
