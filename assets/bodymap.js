/* Interactive body map ("Where does it hurt?")
   Mount: <div data-bodymap data-root="../" data-jane="https://..."></div>
   Optional: data-grid="#selector" renders a crawlable list of every region there. */
(function () {
  var IMG = {
    f: "https://d8j0ntlcm91z4.cloudfront.net/user_3KzGTAUL3KPuuTnCs85a5YjPF6u/hf_20261208_173026_e051c99a-daef-47cd-afc7-6ff2f508e77c.png",
    b: "https://d8j0ntlcm91z4.cloudfront.net/user_3KzGTAUL3KPuuTnCs85a5YjPF6u/hf_20261208_173025_47c34854-fcad-4271-92cc-c9af9178b130.png"
  };
  // f / b = [x%, y%] of the hotspot on the front / back image
  var R = [
    {id:"head", label:"Head + Jaw", f:[50,6.4], b:[50,6.4],
     sum:"Many headaches start in the neck and upper back, not the head. Tight muscles and stiff joints there refer pain up into the skull, temples and behind the eyes.",
     conds:[["Tension headaches","Band-like pressure around the head"],["Cervicogenic headaches","Headaches that start from the neck"],["Jaw tension (TMJ)","Clicking, clenching or a sore jaw"]],
     tx:[["Headaches","headaches/"],["TMJ","tmj/"],["Neck Pain","neck-pain/"],["Massage","massagetherapy/"]]},
    {id:"neck", label:"Neck", f:[50,15], b:[50,13],
     sum:"Neck pain usually comes from joints that have stopped moving well plus muscles working overtime to hold your head up, especially with desk work and phones.",
     conds:[["Neck pain + stiffness","Hard to turn your head or check your blind spot"],["Whiplash","After a car accident or fall"],["Pinched nerve","Pain, tingling or numbness into the arm"],["Tech neck","Posture strain from screens"]],
     tx:[["Neck Pain","neck-pain/"],["Chiropractic","services/"],["Functional Rehab","functionalrehab/"]]},
    {id:"shoulder", label:"Shoulder", f:[61.5,19.8], b:[60,19.8],
     sum:"Shoulder pain is often a tendon that's been overloaded, or a joint that lost motion. We restore the motion, calm the tendon and rebuild strength so it holds.",
     conds:[["Rotator cuff tendinopathy","Ache on the outside of the shoulder"],["Shoulder impingement","Pinching when you reach overhead"],["Frozen shoulder","Stiffness that slowly locks the joint"]],
     tx:[["Shoulder Pain","shoulder-pain/"],["Shockwave","shockwavetherapy/"],["Functional Rehab","functionalrehab/"]]},
    {id:"upper-back", label:"Upper Back", b:[50,25],
     sum:"Mid-back pain is one of the most common complaints we see from desk workers, parents and lifters. Stiff joints between the shoulder blades are often the driver.",
     conds:[["Mid-back pain","Ache or burning between the shoulder blades"],["Posture strain","From sitting, driving or carrying kids"],["Rib + joint stiffness","Sharp pain with a deep breath or twist"]],
     tx:[["Chiropractic","services/"],["Cupping","cupping-therapy/"],["Massage","massagetherapy/"]]},
    {id:"elbow", label:"Elbow + Wrist", f:[68.5,34.5], b:[67.8,33.4],
     sum:"Elbow and wrist pain is usually a tendon that's done too much, too fast. Shockwave and loading the tendon the right way are what actually change it.",
     conds:[["Tennis elbow","Pain on the outside of the elbow"],["Golfer's elbow","Pain on the inside of the elbow"],["Wrist + forearm strain","From typing, lifting or sport"]],
     tx:[["Tennis Elbow","tennis-elbow/"],["Carpal Tunnel","carpal-tunnel/"],["Neuropathy in Hands","neuropathy-hands/"],["Shockwave","shockwavetherapy/"]]},
    {id:"low-back", label:"Low Back", b:[50,37.5],
     sum:"Low back pain is the number one reason people see a chiropractor. Most of it gets better with the right mix of adjustments, movement and strength, without surgery.",
     conds:[["Low back pain","Sudden or nagging, one side or both"],["Sciatica","Pain that travels down the leg"],["Disc-related pain","Bulging or herniated disc symptoms"],["SI joint pain","Pain low in the back near the dimples"]],
     tx:[["Low Back Pain","low-back-pain/"],["Sciatica","sciatica/"],["Herniated Disc","herniated-disc/"],["Scoliosis","scoliosis/"]]},
    {id:"hip", label:"Hip + Pelvis", f:[57.5,43.5], b:[42.3,46.5],
     sum:"Hip pain can come from the joint itself, the tendons on the outside of the hip, or the pelvis and low back. Finding which one is the first step.",
     conds:[["Hip bursitis","Pain on the outside of the hip, worse lying on it"],["Hip + pelvic alignment","Uneven hips, one leg feels shorter"],["Hip flexor strain","Pain in the front of the hip"],["Pregnancy hip pain","Pelvic and hip pain while expecting"]],
     tx:[["Hip Pain","hip-pain/"],["Shockwave","shockwavetherapy/"],["Prenatal Care","prenatal-chiropractic/"]]},
    {id:"knee", label:"Knee", f:[57.7,65.3], b:[57.7,67],
     sum:"Most knee pain isn't a knee problem alone. The hip, ankle and how you load the leg all play a part, so we treat the whole chain.",
     conds:[["Runner's knee","Pain around or behind the kneecap"],["Patellar tendinopathy","Pain just below the kneecap"],["Knee arthritis pain","Stiffness and ache with stairs"],["IT band pain","Pain on the outside of the knee"]],
     tx:[["Knee Pain","knee-pain/"],["Shockwave","shockwavetherapy/"],["Sports Chiropractic","sports-chiropractic/"]]},
    {id:"foot", label:"Foot + Ankle", f:[58.5,89.5], b:[42.3,91.5],
     sum:"Heel and Achilles pain respond really well to shockwave. Numbness, burning or tingling in the feet is a different problem, and that's what NeuroPath is for.",
     conds:[["Plantar fasciitis","Heel pain with your first steps in the morning"],["Achilles tendinopathy","Pain or stiffness above the heel"],["Ankle sprains","Rolled ankles that never quite healed"],["Neuropathy","Numbness, tingling or burning in the feet"]],
     tx:[["Plantar Fasciitis","plantar-fasciitis/"],["Numb Feet","numb-feet/"],["Diabetic Neuropathy","diabetic-neuropathy/"],["NeuroPath","neuropath/"]]}
  ];
  window.BM_REGIONS = R;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  var H = "h3";

  function mount(el) {
    var root = el.getAttribute("data-root") || "", jane = el.getAttribute("data-jane") || "#";
    var view = "f", current = null;
    el.classList.add("bodymap");
    el.innerHTML =
      '<div class="bm-stage" tabindex="-1">' +
        '<div class="bm-fig" data-view="f">' +
          '<img class="bm-img bm-f" src="' + IMG.f + '" alt="Front view of a body scan" width="880" height="1168" decoding="async">' +
          '<img class="bm-img bm-b" src="' + IMG.b + '" alt="Back view of a body scan" width="880" height="1168" decoding="async" loading="lazy">' +
          '<span class="bm-scan" aria-hidden="true"></span>' +
          '<div class="bm-dots"></div>' +
        '</div>' +
        '<div class="bm-hud" aria-hidden="true"><span>SCAN // CVC</span><span class="bm-vlabel">ANTERIOR</span></div>' +
        '<button class="bm-turn" type="button"><span aria-hidden="true">&#8635;</span> <span class="bm-turn-t">Turn around</span></button>' +
      '</div>' +
      '<div class="bm-side">' +
        '<div class="bm-chips" role="tablist" aria-label="Body regions">' +
          R.map(function (r) { return '<button class="bm-chip" role="tab" aria-selected="false" data-id="' + r.id + '">' + esc(r.label) + '</button>'; }).join("") +
        '</div>' +
        '<article class="bm-panel" aria-live="polite"><p class="bm-kicker">Pick an area</p><p class="bm-title">Where Does It Hurt?</p>' +
        '<p class="bm-sum">Tap a glowing point on the body, or pick an area above. You\'ll see the conditions we see most often there and how we treat them.</p></article>' +
      '</div>';

    var fig = el.querySelector(".bm-fig"), dots = el.querySelector(".bm-dots"), panel = el.querySelector(".bm-panel"),
        chips = el.querySelector(".bm-chips"), vlabel = el.querySelector(".bm-vlabel"), turnT = el.querySelector(".bm-turn-t");

    function drawDots() {
      dots.innerHTML = R.filter(function (r) { return r[view]; }).map(function (r) {
        var p = r[view];
        return '<button class="bm-dot' + (current === r.id ? " on" : "") + '" data-id="' + r.id + '" style="left:' + p[0] + '%;top:' + p[1] + '%" aria-label="' + esc(r.label) + '"><span class="tip">' + esc(r.label) + '</span></button>';
      }).join("");
    }
    function setView(v, animate) {
      if (v === view) return;
      if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { view = v; apply(); return; }
      fig.classList.add("turning");
      setTimeout(function () { view = v; apply(); fig.classList.remove("turning"); fig.classList.add("turning-in");
        setTimeout(function () { fig.classList.remove("turning-in"); }, 320); }, 260);
    }
    function apply() {
      fig.setAttribute("data-view", view);
      vlabel.textContent = view === "f" ? "ANTERIOR" : "POSTERIOR";
      turnT.textContent = view === "f" ? "See the back" : "See the front";
      drawDots();
    }
    function show(id) {
      var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return;
      current = id;
      if (!r[view]) setView(view === "f" ? "b" : "f", true); else drawDots();
      chips.querySelectorAll(".bm-chip").forEach(function (c) { c.setAttribute("aria-selected", c.getAttribute("data-id") === id); });
      panel.innerHTML = '<p class="bm-kicker">' + esc(r.label) + '</p><p class="bm-title">What We Treat Here</p><p class="bm-sum">' + esc(r.sum) + '</p>' +
        '<p class="bm-h">Common conditions</p><ul class="bm-conds">' + r.conds.map(function (c) { return '<li>' + esc(c[0]) + '<span>' + esc(c[1]) + '</span></li>'; }).join("") + '</ul>' +
        '<p class="bm-h">How we treat it</p><div class="bm-tx">' + r.tx.map(function (t) { return '<a href="' + root + t[1] + '">' + esc(t[0]) + '</a>'; }).join("") + '</div>' +
        '<a class="btn btn-primary" href="' + jane + '" data-jane="chiro">Book a Visit for ' + esc(r.label) + ' Pain</a>';
      panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
      if (window.gtag) gtag("event", "body_map_click", {region: id});
    }
    chips.addEventListener("click", function (e) { var b = e.target.closest(".bm-chip"); if (b) show(b.getAttribute("data-id")); });
    dots.addEventListener("click", function (e) { var b = e.target.closest(".bm-dot"); if (b) show(b.getAttribute("data-id")); });
    el.querySelector(".bm-turn").addEventListener("click", function () { setView(view === "f" ? "b" : "f", true); });

    // swipe / drag sideways to turn the body around, tilt toward the pointer
    var stage = el.querySelector(".bm-stage"), sx = null;
    stage.addEventListener("pointerdown", function (e) { if (!e.target.closest("button")) sx = e.clientX; });
    window.addEventListener("pointerup", function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 45) setView(view === "f" ? "b" : "f", true); sx = null; });
    if (matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        stage.style.setProperty("--rx", (-y * 5).toFixed(2) + "deg"); stage.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      });
      stage.addEventListener("pointerleave", function () { stage.style.setProperty("--rx", "0deg"); stage.style.setProperty("--ry", "0deg"); });
    }
    apply();

    var gridSel = el.getAttribute("data-grid"), grid = gridSel && document.querySelector(gridSel);
    if (grid) grid.innerHTML = R.map(function (r) {
      return '<div class="bm-card"><' + H + '>' + esc(r.label) + '</' + H + '><ul>' + r.conds.map(function (c) { return '<li>' + esc(c[0]) + '</li>'; }).join("") +
        '</ul><p>Treated with ' + r.tx.map(function (t) { return '<a href="' + root + t[1] + '">' + esc(t[0]) + '</a>'; }).join(", ") + '</p></div>';
    }).join("");
  }
  document.querySelectorAll("[data-bodymap]").forEach(mount);
})();
