
(function () {
  if (window.__eharesolve_v2_loaded) return;
  window.__eharesolve_v2_loaded = true;

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  function setNativeValue(el, value) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, "value"
    ).set;

    el.focus();
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function findButton(text) {
    return [...document.querySelectorAll("button")]
      .find(btn => btn.innerText.trim().includes(text));
  }

  async function runEhaResolve(resiText, delay = 1800) {
    const resis = resiText
      .split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);

    let success = 0;
    let skipped = 0;

    console.log(`🚀 EHA Resolve | ${resis.length} resi | Delay ${delay}ms`);

    for (let i = 0; i < resis.length; i++) {
      const resi = resis[i];

      console.log(`📦 ${i + 1}/${resis.length} → ${resi}`);

      const input = document.querySelector(
        'input[placeholder="Scan or Input"]'
      );

      if (!input) {
        console.error("❌ Input Scan or Input tidak ditemukan!");
        break;
      }

      // Masukkan resi
      setNativeValue(input, resi);

      input.dispatchEvent(new KeyboardEvent("keydown", {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true
      }));

      await sleep(1200);

      // Cek Offline Resolve
      const offlineBtn = findButton("Offline Resolve");

      if (!offlineBtn) {
        console.warn(`⏭️ Skip: ${resi} | Offline Resolve tidak ditemukan`);
        skipped++;
        await sleep(delay);
        continue;
      }

      offlineBtn.click();
      await sleep(1000);

      // Klik Konfirmasi
      const confirmBtn = findButton("Konfirmasi");

      if (!confirmBtn) {
        console.warn(`⏭️ Skip: ${resi} | Konfirmasi tidak ditemukan`);
        skipped++;
        await sleep(delay);
        continue;
      }

      confirmBtn.click();

      success++;
      console.log(`✅ Selesai: ${resi}`);

      await sleep(delay);
    }

    console.log("🎉 Proses selesai!");
    console.log(`✅ Berhasil: ${success}`);
    console.log(`⏭️ Skip: ${skipped}`);
    console.log(`📦 Total: ${resis.length}`);
  }

  window.runEhaResolve = runEhaResolve;
})();
