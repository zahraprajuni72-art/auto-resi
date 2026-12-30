
// eharesolve.js
(function () {
  if (window.__eharesolve_loaded) return;
  window.__eharesolve_loaded = true;

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function setNativeValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, "value"
    ).set;

    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function pressEnter(input) {
    const opts = {
      key: "Enter",
      code: "Enter",
      keyCode: 13,
      which: 13,
      bubbles: true
    };

    ["keydown", "keypress", "keyup"].forEach(type => {
      input.dispatchEvent(new KeyboardEvent(type, opts));
    });
  }

  async function waitFor(selector, timeout = 10000) {
    const start = Date.now();

    while (Date.now() - start < timeout) {
      const el = [...document.querySelectorAll(selector)]
        .find(e => e.offsetParent !== null && !e.disabled);

      if (el) return el;
      await sleep(300);
    }

    console.error("❌ Input timeout:", selector);
    return null;
  }

  async function waitButton(text, timeout = 10000) {
    const start = Date.now();

    while (Date.now() - start < timeout) {
      const btn = [...document.querySelectorAll("button")]
        .find(b =>
          b.offsetParent !== null &&
          !b.disabled &&
          b.innerText.trim().includes(text)
        );

      if (btn) return btn;
      await sleep(300);
    }

    return null;
  }

  async function runEhaResolve(resiText, delay = 1800) {
    const resiList = (resiText || "")
      .split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);

    console.log(`🚀 EHA Resolve | ${resiList.length} resi`);

    for (let i = 0; i < resiList.length; i++) {
      const resi = resiList[i];

      console.log(`📦 ${i + 1}/${resiList.length} → ${resi}`);

      // 1. Cari input resi
      const input = await waitFor(
        'input[placeholder="Scan or Input"]',
        10000
      );

      if (!input) {
        console.error("❌ Input resi tidak ditemukan:", resi);
        break;
      }

      // 2. Isi resi
      input.focus();
      setNativeValue(input, "");
      setNativeValue(input, resi);
      pressEnter(input);

      console.log("✏️ Resi dikirim:", resi);

      // 3. Tunggu hasil pencarian
      await sleep(1200);

      // 4. Offline Resolve
      const offlineBtn = await waitButton("Offline Resolve", 10000);

      if (!offlineBtn) {
        console.warn("⚠️ Offline Resolve tidak ditemukan:", resi);
        await sleep(delay);
        continue;
      }

      offlineBtn.click();
      console.log("🖱️ Offline Resolve diklik");

      // 5. Konfirmasi
      const confirmBtn = await waitButton("Konfirmasi", 10000);

      if (!confirmBtn) {
        console.warn("⚠️ Konfirmasi tidak ditemukan:", resi);
        await sleep(delay);
        continue;
      }

      confirmBtn.click();
      console.log("🖱️ Konfirmasi diklik");

      // 6. Tunggu proses
      await sleep(1500);

      console.log("⏳ Konfirmasi dikirim:", resi);

      await sleep(delay);
    }

    console.log("🎉 Batch selesai dijalankan!");
  }

  window.runEhaResolve = runEhaResolve;
})();
