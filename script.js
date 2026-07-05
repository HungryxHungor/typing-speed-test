(function () {
  "use strict";

  const SENTENCES = [
    "The quick brown fox jumps over the lazy dog near the riverbank.",
    "Practice makes perfect when it comes to typing quickly and accurately.",
    "A journey of a thousand miles begins with a single step forward.",
    "Simplicity is the ultimate form of sophistication in good design.",
    "The early bird catches the worm but the second mouse gets the cheese.",
    "Programming is the art of telling another human what one wants the computer to do.",
    "Never underestimate the power of a well placed cup of coffee.",
    "Consistency beats intensity when you are trying to build a new habit.",
    "The stars above the quiet mountain shone brighter than any city light.",
    "Good code is its own best documentation, so write it with care."
  ];


  const sentenceEl = document.getElementById("sentence");
  const inputEl = document.getElementById("input");
  const timeStat = document.getElementById("timeStat");
  const wpmStat = document.getElementById("wpmStat");
  const accStat = document.getElementById("accStat");
  const restartBtn = document.getElementById("restartBtn");
  const resultEl = document.getElementById("result");
  const resultWpm = document.getElementById("resultWpm");
  const resultDetail = document.getElementById("resultDetail");
  const infoBtn = document.getElementById("infoBtn");
  const infoModal = document.getElementById("infoModal");
  const closeInfo = document.getElementById("closeInfo");



  let target = "";
  let startTime = null;
  let timerId = null;
  let finished = false;
  let totalKeystrokes = 0;
  let correctKeystrokes = 0;

  function pickSentence() {
    return SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
  }

  function renderSentence(typed) {
    let html = "";
    for (let i = 0; i < target.length; i++) {
      const char = target[i];
      let cls = "pending";
      if (i < typed.length) {
        cls = typed[i] === char ? "correct" : "wrong";
      } else if (i === typed.length) {
        cls = "pending current";
      }
      html += `<span class="${cls}">${escapeHtml(char)}</span>`;
    }
    sentenceEl.innerHTML = html;
  }


  function escapeHtml(ch) {
    return ch.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }


  function startTimerLoop() {
    timerId = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      timeStat.textContent = elapsed.toFixed(1) + "s";
      updateLiveStats(elapsed);
    }, 100);
  }


  function updateLiveStats(elapsedSeconds) {
    const minutes = elapsedSeconds / 60 || 1 / 60;
    const words = inputEl.value.length / 5;
    const wpm = Math.round(words / minutes);
    wpmStat.textContent = isFinite(wpm) ? wpm : 0;

    const acc = totalKeystrokes === 0 ? 100 : Math.round((correctKeystrokes / totalKeystrokes) * 100);
    accStat.textContent = acc + "%";
  }


  function finishTest() {
    finished = true;
    clearInterval(timerId);
    inputEl.disabled = true;

    const elapsedSeconds = (Date.now() - startTime) / 1000;
    const minutes = elapsedSeconds / 60;
    const words = target.length / 5;
    const wpm = Math.max(1, Math.round(words / minutes));
    const acc = totalKeystrokes === 0 ? 100 : Math.round((correctKeystrokes / totalKeystrokes) * 100);

    wpmStat.textContent = wpm;
    accStat.textContent = acc + "%";
    timeStat.textContent = elapsedSeconds.toFixed(1) + "s";

    resultWpm.textContent = wpm + " WPM";
    resultDetail.textContent = "Finished in " + elapsedSeconds.toFixed(1) + "s with " + acc + "% accuracy.";
    resultEl.classList.add("show");
  }



  function reset() {
    target = pickSentence();
    startTime = null;
    finished = false;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    clearInterval(timerId);

    inputEl.value = "";
    inputEl.disabled = false;
    inputEl.maxLength = target.length;
    timeStat.textContent = "0.0s";
    wpmStat.textContent = "0";
    accStat.textContent = "100%";
    resultEl.classList.remove("show");

    renderSentence("");
    inputEl.focus();
  }




  inputEl.addEventListener("keydown", (e) => {
    if (finished) return;
    if (e.key.length === 1) {
      const idx = inputEl.value.length;
      totalKeystrokes++;
      if (target[idx] === e.key) correctKeystrokes++;
    }
  });



  inputEl.addEventListener("input", () => {
    if (finished) return;

    if (startTime === null) {
      startTime = Date.now();
      startTimerLoop();
    }

    let typed = inputEl.value;

    // Never let typed text exceed the target length, and re-check for a
    // finish immediately after clamping (fixes the timer getting "stuck").
    if (typed.length > target.length) {
      typed = typed.slice(0, target.length);
      inputEl.value = typed;
    }

    renderSentence(typed);

    if (typed === target) {
      finishTest();
    }
  });



  restartBtn.addEventListener("click", reset);

  infoBtn.addEventListener("click", () => infoModal.classList.remove("hidden"));
  closeInfo.addEventListener("click", () => infoModal.classList.add("hidden"));
  infoModal.addEventListener("click", (e) => {
    if (e.target === infoModal) infoModal.classList.add("hidden");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") infoModal.classList.add("hidden");
  });


  
  reset();
})();