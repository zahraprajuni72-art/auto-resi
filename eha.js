/*                                                                                                                                                                                                                                      
    mm     mmmmm       mmmm              mmmmmm       mm     mmmmmm       mm     mm        mm    mm               mm     mmmmmm      mmmm              mm   mmm     mm     mmm  mmm     mm     mmmmmm     mmmmmm              mmmmm   
   ####    ##"""##    ##""##             ##""""#m    ####    ##""""##    ####    ##        ##    ##              ####    ##""""#m   ##""##             ##  ##"     ####    ###  ###    ####    ##""""##   ""##""             #""""##  
   ####    ##    ##  ##    ##            ##    ##    ####    ##    ##    ####    ##        ##    ##              ####    ##    ##  ##    ##            ##m##       ####    ########    ####    ##    ##     ##                   m#"  
  ##  ##   ##    ##  ##    ##            ######"    ##  ##   #######    ##  ##   ##        ##    ##             ##  ##   ######"   ##    ##            #####      ##  ##   ## ## ##   ##  ##   #######      ##                 m##"   
  ######   ##    ##  ##    ##            ##         ######   ##  "##m   ######   ##        ##    ##             ######   ##        ##    ##            ##  ##m    ######   ## "" ##   ######   ##  "##m     ##                 ##     
 m##  ##m  ##mmm##    ##mm##             ##        m##  ##m  ##    ##  m##  ##m  ##mmmmmm  "##mm##"            m##  ##m  ##         ##mm##             ##   ##m  m##  ##m  ##    ##  m##  ##m  ##    ##   mm##mm               mm     
 ""    ""  """""       """"              ""        ""    ""  ""    """ ""    ""  """"""""    """"              ""    ""  ""          """"              ""    ""  ""    ""  ""    ""  ""    ""  ""    """  """"""               ""     
*/                                                                                                                                                                                                                                      
                                                                                                                                                                                                                                      


















































































// auto_resi.js
(function () {
  if (window.__auto_resi_loaded) return;
  window.__auto_resi_loaded = true;

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function setNativeValue(el, value) {
    const proto = Object.getPrototypeOf(el);
    const desc = Object.getOwnPropertyDescriptor(proto, "value");

    if (desc?.set) desc.set.call(el, value);
    else el.value = value;

    el.dispatchEvent(new Event("Scan or Input", { bubbles: true }));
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

  async function waitForSelector(selector, timeout = 10000) {
    const start = Date.now();

    while (Date.now() - start < timeout) {
      const el = [...document.querySelectorAll(selector)]
        .find(el => el.offsetParent !== null && !el.disabled);

      if (el) return el;

      await sleep(300);
    }

    console.error("❌ Timeout:", selector);
    return null;
  }

  async function processDaftarResiText(daftarResiText) {
    const resiList = (daftarResiText || "")
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean);

    console.log(`🚀 Auto Resi: ${resiList.length} resi`);

    for (let i = 0; i < resiList.length; i++) {
      const resi = resiList[i];

      console.log(`🚚 ${i + 1}/${resiList.length} → ${resi}`);

      // 1. Input resi
      const input = await waitForSelector(
        'input[placeholder="Scan or Input"]',
        10000
      );

      if (!input) {
        console.error("❌ Input resi tidak ditemukan:", resi);
        break;
      }

      input.focus();
      setNativeValue(input, resi);
      pressEnter(input);

      await sleep(1000);

      // 2. Input alasan
      const alasanInput = await waitForSelector(
        'input[placeholder="Mohon masukan"]',
        10000
      );

      if (!alasanInput) {
        console.warn("⚠️ Input alasan tidak ditemukan:", resi);
        continue;
      }

      alasanInput.focus();
      setNativeValue(alasanInput, "Salah Assigned Kurir");
      pressEnter(alasanInput);
      alasanInput.blur();

      await sleep(1000);

      // 3. Klik tombol Resolve
      const resolveBtn = await waitForSelector(
        'button.ssc-button.ssc-btn-type-text[data-chain-click*="resolve_update_status"]',
        5000
      );

      if (!resolveBtn) {
        console.warn("⚠️ Tombol Resolve tidak ditemukan:", resi);
        continue;
      }

      resolveBtn.click();
      console.log("🟢 Resolve diklik");

      await sleep(700);

      // 4. Klik tombol Confirm
      const confirmBtn = await waitForSelector(
        'button.ssc-message-box-action-button.ssc-btn-type-primary',
        5000
      );

      if (!confirmBtn) {
        console.warn("⚠️ Tombol Confirm tidak ditemukan:", resi);
        continue;
      }

      confirmBtn.click();
      console.log("✅ Confirm diklik");

      await sleep(1000);
    }

    console.log("🎉 Proses batch selesai!");
  }

  window.runAutoResi = processDaftarResiText;
})();
