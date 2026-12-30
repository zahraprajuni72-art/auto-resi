
(function () {
  if (window.__auto_resi_loaded) return;
  window.__auto_resi_loaded = true;

  const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, Math.min(ms, 2000)));

  function setNativeValue(el, value) {
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;

    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;

    if (setter) setter.call(el, value);
    else el.value = value;

    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function pressEnter(el) {
    const opts = {
      key: "Enter",
      code: "Enter",
      keyCode: 13,
      which: 13,
      bubbles: true
    };

    ["keydown", "keypress", "keyup"].forEach(type => {
      el.dispatchEvent(new KeyboardEvent(type, opts));
    });
  }

  async function waitFor(fn, timeout = 2000) {
    const start = Date.now();

    while (Date.now() - start < Math.min(timeout, 2000)) {
      const el = fn();
      if (el) return el;
      await sleep(300);
    }

    return null;
  }

  function getResiInput() {
    return [...document.querySelectorAll("input")].find(el =>
      el.getAttribute("placeholder") === "Scan or Input" &&
      el.offsetWidth > 0 &&
      el.offsetHeight > 0 &&
      !el.disabled
    );
  }

  function getOfflineResolve() {
    return [...document.querySelectorAll("button")].find(btn =>
      btn.innerText.trim() === "Offline Resolve" &&
      btn.offsetWidth > 0 &&
      btn.offsetHeight > 0 &&
      !btn.disabled &&
      !btn.classList.contains("ssc-btn-disabled")
    );
  }

  function getConfirm() {
    return [...document.querySelectorAll("button")].find(btn =>
      btn.innerText.trim().includes("Konfirmasi") &&
      btn.offsetWidth > 0 &&
      btn.offsetHeight > 0 &&
      !btn.disabled &&
      !btn.classList.contains("ssc-btn-disabled")
    );
  }

  async function processResi(resi, delay) {
    console.log(`📦 Processing: ${resi}`);

    // 1. INPUT RESI

    const input = await waitFor(getResiInput);

    if (!input) {
      console.warn(`⚠ Input tidak ditemukan: ${resi}`);
      return false;
    }

    input.focus();
    setNativeValue(input, "");
    setNativeValue(input, resi);
    pressEnter(input);

    console.log("⌨️ Resi dimasukkan");
    console.log("⚡ Mencari Offline Resolve #1...");

    // 2. OFFLINE RESOLVE #1

    const offline1 = await waitFor(getOfflineResolve);

    if (!offline1) {
      console.warn("⚠ Offline Resolve #1 tidak ditemukan");
      return false;
    }

    offline1.click();
    console.log("🖱 Offline Resolve #1 diklik");

    // 3. KONFIRMASI #1

    await sleep(1000);

    const confirm1 = await waitFor(getConfirm);

    if (!confirm1) {
      console.warn("⚠ Konfirmasi #1 tidak ditemukan");
      return false;
    }

    confirm1.click();
    console.log("🖱 Konfirmasi #1 diklik");

    // 4. OFFLINE RESOLVE #2

    await sleep(1000);

    const offline2 = await waitFor(getOfflineResolve);

    if (!offline2) {
      console.warn("⚠ Offline Resolve #2 tidak ditemukan");
      return false;
    }

    offline2.click();
    console.log("🖱 Offline Resolve #2 diklik");

    // 5. KONFIRMASI #2

    await sleep(1000);

    const confirm2 = await waitFor(getConfirm);

    if (!confirm2) {
      console.warn("⚠ Konfirmasi #2 tidak ditemukan");
      return false;
    }

    confirm2.click();

    console.log(`✅ SELESAI: ${resi}`);

    await sleep(delay);

    return true;
  }

  async function runAutoResi(resiText, delay = 2000) {
    const resis = resiText
      .split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);

    let success = 0;
    let skipped = 0;

    console.log(`🚀 AUTO RESI | Total: ${resis.length}`);

    for (let i = 0; i < resis.length; i++) {
      const resi = resis[i];

      console.log(`\n========== ${i + 1}/${resis.length} ==========`);

      try {
        const result = await processResi(resi, delay);

        if (result) {
          success++;
          console.log(`🎯 BERHASIL: ${resi}`);
        } else {
          skipped++;
          console.warn(`⏭ SKIP: ${resi}`);
        }

      } catch (error) {
        skipped++;
        console.error(`❌ ERROR: ${resi}`, error);
      }

      await sleep(500);
    }

    console.log("================================");
    console.log("🏁 AUTO RESI SELESAI");
    console.log(`✅ Berhasil: ${success}`);
    console.log(`⏭ Skip/Error: ${skipped}`);
    console.log(`📦 Total: ${resis.length}`);
    console.log("================================");

    return { success, skipped, total: resis.length };
  }

  window.runAutoResi = runAutoResi;

  console.log("✅ Auto Resi Loaded");
})();
