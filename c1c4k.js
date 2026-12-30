
(function () {
  if (window.__auto_resi_loaded) return;
  window.__auto_resi_loaded = true;

  const sleep = ms => new Promise(r => setTimeout(r, Math.min(ms, 2000)));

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

  async function waitForInput(placeholder, timeout = 2000) {
    const start = Date.now();

    while (Date.now() - start < Math.min(timeout, 2000)) {
      const el = [...document.querySelectorAll("input")]
        .find(el =>
          el.getAttribute("placeholder") === placeholder &&
          el.offsetWidth > 0 &&
          el.offsetHeight > 0 &&
          !el.disabled
        );

      if (el) return el;
      await sleep(300);
    }

    return null;
  }

  async function waitForSelector(selector, timeout = 2000) {
    const start = Date.now();

    while (Date.now() - start < Math.min(timeout, 2000)) {
      const el = [...document.querySelectorAll(selector)]
        .find(el =>
          el.offsetWidth > 0 &&
          el.offsetHeight > 0 &&
          !el.disabled
        );

      if (el) return el;
      await sleep(300);
    }

    return null;
  }

  async function runAutoResi(resiText, delay = 2000) {
    const resis = resiText.split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);

    let success = 0;
    let skipped = 0;

    console.log(`🚀 AUTO RESI | ${resis.length} resi | Delay ${delay}ms`);

    for (let i = 0; i < resis.length; i++) {
      const resi = resis[i];

      console.log(`📦 ${i + 1}/${resis.length}: ${resi}`);

      try {
        // 1. Input resi
        const input = await waitForInput("Scan or Input");

        if (!input) {
          console.warn(`⏭️ Input resi tidak ditemukan: ${resi}`);
          skipped++;
          continue;
        }

        input.focus();
        setNativeValue(input, "");
        setNativeValue(input, resi);
        pressEnter(input);

        await sleep(1000);

        // 2. Input alasan
        const alasan = await waitForInput("Mohon masukan");

        if (!alasan) {
          console.warn(`⏭️ Input alasan tidak ditemukan: ${resi}`);
          skipped++;
          await sleep(delay);
          continue;
        }

        alasan.focus();
        setNativeValue(alasan, "Salah Assigned Kurir");
        pressEnter(alasan);
        alasan.blur();

        await sleep(1000);

        // 3. Klik Resolve
        const resolveBtn = await waitForSelector(
          'button.ssc-button.ssc-btn-type-text[data-chain-click*="resolve_update_status"]',
          2000
        );

        if (!resolveBtn) {
          console.warn(`⏭️ Resolve tidak ditemukan: ${resi}`);
          skipped++;
          await sleep(delay);
          continue;
        }

        resolveBtn.click();
        console.log("🟢 Resolve diklik");

        await sleep(700);

        // 4. Klik Confirm
        const confirmBtn = await waitForSelector(
          'button.ssc-message-box-action-button.ssc-btn-type-primary',
          2000
        );

        if (!confirmBtn) {
          console.warn(`⏭️ Confirm tidak ditemukan: ${resi}`);
          skipped++;
          await sleep(delay);
          continue;
        }

        confirmBtn.click();
        success++;

        console.log(`✅ Confirm diklik: ${resi}`);

        await sleep(delay);

      } catch (error) {
        skipped++;
        console.error(`❌ Error ${resi}:`, error);
        await sleep(delay);
      }
    }

    console.log("🏁 AUTO RESI SELESAI");
    console.log(`✅ Confirm diklik: ${success}`);
    console.log(`⏭️ Skip/Error: ${skipped}`);
    console.log(`📦 Total: ${resis.length}`);
  }

  window.runAutoResi = runAutoResi;

  console.log("✅ Auto Resi Loaded");
})();
