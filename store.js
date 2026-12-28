/* =========================================================
   Valedict AI store settings: the only file you need to edit.
   ========================================================= */
const STORE = {
  contactEmail: "",   // e.g. "help@valedict.ai". Empty = email lines say "coming soon".

  // One entry per product. Add more objects to sell more tools.
  products: [
    {
      id: "meetcoach",
      name: "MeetCoach",
      kind: "Chrome extension, lifetime licence",
      image: "assets/meetcoach.png",
      blurb: "Turns your Google Meet calls into minutes and action items with deadlines, and shows you how you really speak.",
      points: [
        "Minutes, decisions and action items with owners and dates",
        "Your words per minute, talk share and filler words",
        "Chat with any past meeting, export a PDF report"
      ],
      price: {
        // Make two Razorpay PAYMENT PAGES (not Payment Links, which work for one buyer only)
        // and paste their URLs here. Until then the button shows a "checkout opens soon" note.
        INR: { amount: 499, link: "https://rzp.io/rzp/YOUR-INR-LINK" },
        USD: { amount: 19,  link: "https://rzp.io/rzp/YOUR-USD-LINK" }
      }
    }
    // , { id: "next-tool", name: "...", kind: "...", image: "...", blurb: "...", points: [...], price: {...} }
  ],

  // Placeholder rows that show what's coming. Set to [] to hide.
  upcoming: [
    { name: "Next tool", blurb: "In the works. Want to hear when it's out?" }
  ]
};

/* ---------- Region detection ----------
   Uses the visitor's time zone, which the browser already knows.
   No location permission, no IP lookup, nothing sent anywhere,
   and a VPN doesn't change it. */
const INR_ZONES = {
  "Asia/Kolkata": "India",
  "Asia/Calcutta": "India",
  "Asia/Karachi": "Pakistan",
  "Asia/Kathmandu": "Nepal",
  "Asia/Katmandu": "Nepal"
};

function detectRegion() {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  if (INR_ZONES[tz]) return { currency: "INR", country: INR_ZONES[tz] };
  return { currency: "USD", country: "" };   // US, Europe, Russia and everywhere else
}

function formatPrice(currency, amount) {
  return currency === "INR"
    ? "₹" + amount.toLocaleString("en-IN")
    : "$" + amount.toLocaleString("en-US");
}

function checkoutReady(link) {
  return /^https:\/\//.test(link || "") && !/YOUR-/.test(link);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

(function render() {
  const region = detectRegion();
  document.documentElement.dataset.currency = region.currency;

  const note = document.querySelector("[data-region-note]");
  if (note) {
    note.textContent = region.currency === "INR"
      ? `Prices for ${region.country}, in rupees. One payment, yours to keep.`
      : "Prices in US dollars. One payment, yours to keep.";
  }

  const shelf = document.querySelector("[data-shelf]");
  if (shelf) {
    const rows = STORE.products.map(p => {
      const pr = p.price[region.currency];
      return `
      <li class="item" id="${esc(p.id)}">
        <img class="thumb" src="${esc(p.image)}" alt="${esc(p.name)} screen" loading="lazy" width="400" height="760">
        <div class="item-main">
          <h3>${esc(p.name)}</h3>
          <p class="kind">${esc(p.kind)}</p>
          <p>${esc(p.blurb)}</p>
          <ul class="points">${p.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
        <div class="buybox">
          <p class="price">${formatPrice(region.currency, pr.amount)}</p>
          ${checkoutReady(pr.link)
            ? `<a class="btn buy" href="${esc(pr.link)}" target="_blank" rel="noopener">Buy ${esc(p.name)}</a>`
            : `<button class="btn buy" type="button" data-soon="${esc(p.id)}" aria-controls="soon-${esc(p.id)}" aria-expanded="false">Buy ${esc(p.name)}</button>
               <p class="soon-note" id="soon-${esc(p.id)}" role="status" hidden>Checkout opens in a few days.${STORE.contactEmail ? ` To get it first, email <strong>${esc(STORE.contactEmail)}</strong>.` : ""}</p>`}
          <p class="small">All sales final. <a href="refund.html">Refund policy</a></p>
        </div>
      </li>`;
    });
    const soon = (STORE.upcoming || []).map(u => `
      <li class="item soon">
        <div class="item-main">
          <h3>${esc(u.name)}</h3>
          <p>${STORE.contactEmail ? `${esc(u.blurb)} <a href="mailto:${esc(STORE.contactEmail)}">Email us</a>.` : "In the works."}</p>
        </div>
      </li>`);
    shelf.innerHTML = rows.concat(soon).join("");
    shelf.addEventListener("click", e => {
      const b = e.target.closest("[data-soon]");
      if (!b) return;
      const note = document.getElementById("soon-" + b.dataset.soon);
      note.hidden = !note.hidden;
      b.setAttribute("aria-expanded", String(!note.hidden));
    });
  }

  document.querySelectorAll("[data-email]").forEach(a => {
    if (STORE.contactEmail) { a.href = "mailto:" + STORE.contactEmail; a.textContent = STORE.contactEmail; }
    else { const s = document.createElement("span"); s.textContent = "our support email (being set up)"; a.replaceWith(s); }
  });
  document.querySelectorAll("[data-year]").forEach(s => { s.textContent = new Date().getFullYear(); });
})();
