(function () {

  const scene = document.querySelector(".scene");
  const sceneImgs = document.querySelectorAll(".scene img[data-bg]");
  if (scene && sceneImgs.length) {
    const keys = [];
    const urls = {};
    sceneImgs.forEach((img) => {
      const k = img.getAttribute("data-bg");
      if (!k) return;
      if (keys.indexOf(k) === -1) keys.push(k);
      urls[k] = img.currentSrc || img.getAttribute("src");
    });
    let ticking = false;
    const paint = (key) => {
      const url = urls[key] || urls[keys[0]];
      if (url) scene.style.backgroundImage = 'url("' + url + '")';
    };
    const pick = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const t = Math.min(1, Math.max(0, window.scrollY / max));
      const start = 0.1;
      const end = 0.88;
      let u = 0;
      if (t > start) u = Math.min(1, (t - start) / (end - start));
      paint(keys[Math.min(keys.length - 1, Math.floor(u * keys.length))] || keys[0]);
      ticking = false;
    };
    paint(keys[0]);
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(pick);
      }
    }, { passive: true });
  }

  const btn = document.querySelector("[data-menu]");
  const panel = document.querySelector("[data-panel]");
  if (btn && panel) {
    const setMenu = (open) => {
      panel.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenu(!panel.classList.contains("open"));
    });
    panel.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", (e) => {
      if (panel.classList.contains("open") && !e.target.closest(".header")) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1100) setMenu(false);
    });
    window.addEventListener("pageshow", () => setMenu(false));
  }

  const api = window.SARA_API || "";

  async function loadSlots(select) {
    if (!select || !api) return;
    try {
      const res = await fetch(api + "/api/slots");
      const data = await res.json();
      select.innerHTML = '<option value="">בחרו יום ושעה</option>';
      Object.keys(data).forEach((day) => {
        data[day].forEach((time) => {
          const opt = document.createElement("option");
          opt.value = day + "|" + time;
          opt.textContent = day + " · " + time;
          select.appendChild(opt);
        });
      });
    } catch (e) {
      select.innerHTML = '<option value="">היומן ייפתח אחרי חיבור השרת</option>';
    }
  }

  document.querySelectorAll("[data-slot]").forEach(loadSlots);

  document.querySelectorAll("[data-lead-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const slot = (fd.get("slot") || "").split("|");
      if (slot.length === 2) {
        fd.set("slot_date", slot[0]);
        fd.set("slot_time", slot[1]);
      }
      const name = fd.get("name") || "";
      const phone = fd.get("phone") || "";
      const service = fd.get("service") || "";
      const msg = fd.get("message") || "";
      const wa =
        "https://wa.me/972502031388?text=" +
        encodeURIComponent(
          "שלום שרה סקאלפ, שמי " + name + ". טלפון: " + phone + ". טיפול: " + service + ". " + msg
        );

      if (api) {
        try {
          const res = await fetch(api + "/api/leads", { method: "POST", body: fd });
          const json = await res.json();
          if (json.ok) {
            form.reset();
            alert("הפנייה נשמרה. נפתח וואטסאפ לאישור.");
            window.open(json.whatsapp || wa, "_blank");
            return;
          }
        } catch (err) {}
      }
      window.open(wa, "_blank");
    });
  });

  document.querySelectorAll("[data-wa-form]").forEach((form) => {
    if (form.hasAttribute("data-lead-form")) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const text = encodeURIComponent(
        "שלום שרה סקאלפ, שמי " + (data.get("name") || "") + ". טלפון: " + (data.get("phone") || "") + ". טיפול: " + (data.get("service") || "") + ". " + (data.get("message") || "")
      );
      window.open("https://wa.me/972502031388?text=" + text, "_blank");
    });
  });
})();
