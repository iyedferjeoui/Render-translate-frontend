/* ============================================================
   Gemini AI Translator — frontend logic
   Talks directly to the Render backend below. No settings UI;
   the backend holds the Gemini API key server-side.
   ============================================================ */

(() => {
  "use strict";

  const BACKEND_URL = "https://render-translate-backend.onrender.com";

  // ----- DOM -----
  const $ = (id) => document.getElementById(id);

  const sourceLang   = $("sourceLang");
  const targetLang   = $("targetLang");
  const sourceText   = $("sourceText");
  const result       = $("result");
  const charCount    = $("charCount");
  const modelInfo    = $("modelInfo");

  const clearBtn     = $("clearBtn");
  const copyBtn      = $("copyBtn");
  const swapBtn      = $("swapBtn");
  const translateBtn = $("translateBtn");
  const errorBox     = $("error");

  sourceText.addEventListener("input", () => {
    charCount.textContent = sourceText.value.length;
  });

  clearBtn.addEventListener("click", () => {
    sourceText.value = "";
    result.innerHTML = '<span class="placeholder">Translation will appear here…</span>';
    modelInfo.textContent = "";
    copyBtn.disabled = true;
    charCount.textContent = "0";
    hideError();
    sourceText.focus();
  });

  copyBtn.addEventListener("click", async () => {
    const text = result.textContent.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const original = copyBtn.textContent;
      copyBtn.textContent = "✓ Copied";
      setTimeout(() => (copyBtn.textContent = original), 1500);
    } catch {
      showError("Copy failed. Your browser may block clipboard access.");
    }
  });

  swapBtn.addEventListener("click", () => {
    const s = sourceLang.value;
    const t = targetLang.value;
    if (s === "Auto-detect") {
      showError("Cannot swap from Auto-detect. Pick a specific source language first.");
      return;
    }
    sourceLang.value = t;
    targetLang.value = s;
    const oldSource = sourceText.value;
    const oldResult = result.textContent.trim();
    const isPlaceholder = !!result.querySelector(".placeholder");
    sourceText.value = oldResult && !isPlaceholder ? oldResult : "";
    result.innerHTML = oldSource
      ? `<span>${escapeHtml(oldSource)}</span>`
      : '<span class="placeholder">Translation will appear here…</span>';
    charCount.textContent = sourceText.value.length;
    copyBtn.disabled = !oldSource;
  });

  async function doTranslate() {
    hideError();

    const text = sourceText.value.trim();
    if (!text) {
      showError("Please enter some text to translate.");
      sourceText.focus();
      return;
    }
    if (sourceLang.value === targetLang.value) {
      showError("Source and target languages must be different.");
      return;
    }

    setLoading(true);

    try {
      const ctrl = new AbortController();
      // Generous timeout for Render cold starts (up to 60s)
      const t = setTimeout(() => ctrl.abort(), 60000);

      const resp = await fetch(`${BACKEND_URL}/api/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_lang: sourceLang.value,
          target_lang: targetLang.value,
          text,
        }),
        signal: ctrl.signal,
      });
      clearTimeout(t);

      let data;
      try { data = await resp.json(); }
      catch { throw new Error(`Server returned ${resp.status} ${resp.statusText}`); }

      if (!resp.ok) throw new Error(data.error || `Request failed (${resp.status})`);

      result.innerHTML = `<span>${escapeHtml(data.translation)}</span>`;
      modelInfo.textContent = data.model ? `via ${data.model}` : "";
      copyBtn.disabled = false;
    } catch (e) {
      const msg = e.name === "AbortError"
        ? "Request timed out. The server might be waking up (Render free tier can take 30-60s on first request) — please try again."
        : (e.message || "Something went wrong.");
      showError(msg);
      result.innerHTML = '<span class="placeholder">Translation failed.</span>';
      copyBtn.disabled = true;
    } finally {
      setLoading(false);
    }
  }

  translateBtn.addEventListener("click", doTranslate);

  // Ctrl/Cmd+Enter to translate
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      doTranslate();
    }
  });

  function setLoading(loading) {
    translateBtn.disabled = loading;
    translateBtn.querySelector(".btn-label").textContent =
      loading ? "Translating… (server may be waking up)" : "Translate";
    translateBtn.querySelector(".spinner").hidden = !loading;
    swapBtn.disabled = loading;
    sourceText.disabled = loading;
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  function hideError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
