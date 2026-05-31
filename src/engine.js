/* =============================================================================
   engine.js — מנוע המערכת
   =============================================================================
   קורא את הגדרות התבניות מ-templates.js ובונה את החיפוש, הגלריה והעורך.
   בדרך כלל אין צורך לערוך קובץ זה — כל השינויים נעשים ב-templates.js.
============================================================================= */

// ---- רשימת הפונטים הזמינים לבחירה ----
// label = השם שמופיע בתפריט; css = ערך ה-font-family.
// להוספת הפונט הקנוי: הטמיעי אותו ב-fonts.css והוסיפי כאן שורה.
const FONTS = [
  { id: "frank",  label: "פרנק רוהל (קלאסי)",  css: "'Frank Ruhl Libre','David Libre',serif" },
  { id: "david",  label: "דוד (מסורתי)",       css: "'David Libre','Frank Ruhl Libre',serif" },
  { id: "narkis", label: "נרקיס (ספרדי)",       css: "'Noto Serif Hebrew','David Libre',serif" },
  { id: "heebo",  label: "הבו (מודרני)",        css: "'Heebo','Arial Hebrew',sans-serif" }
  // { id: "yeshiva", label: "הפונט הקנוי", css: "'YeshivaFont',serif" },  // לאחר הטמעה ב-fonts.css
];
const DEFAULT_FONT = FONTS[0].css;
function fontCss(id){ const f = FONTS.find(x=>x.id===id); return f ? f.css : DEFAULT_FONT; }

// ---- מצב המערכת ----
let currentTemplate = null;   // התבנית הנבחרת
let fieldValues = {};         // ערכי השדות הנוכחיים
let calib = {};               // היסטי כיול לכל שדה {key:{dy,dx,dsize}}
let fieldFonts = {};          // פונט נבחר לכל שדה {key: fontId}
let img = null;               // אובייקט התמונה הטעונה
let imgReady = false;

// ---- אלמנטים ----
const $ = id => document.getElementById(id);
const galleryView = $("galleryView");
const editorView  = $("editorView");
const searchInput = $("searchInput");
const galleryGrid = $("galleryGrid");
const noResults   = $("noResults");

// =============================================================================
// שלב 1 — גלריה וחיפוש
// =============================================================================
function buildGallery(filter = "") {
  galleryGrid.innerHTML = "";
  const term = filter.trim().toLowerCase();
  const matches = TEMPLATES.filter(t =>
    term === "" || t.title.toLowerCase().includes(term)
  );

  noResults.style.display = matches.length ? "none" : "block";

  matches.forEach((t, i) => {
    const card = document.createElement("button");
    card.className = "card";
    card.style.animationDelay = (i * 0.04) + "s";
    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="templates/${t.image}" alt="${t.title}" loading="lazy">
      </div>
      <div class="card-title">${t.title}</div>`;
    card.onclick = () => openEditor(t);
    galleryGrid.appendChild(card);
  });
}

searchInput.addEventListener("input", e => buildGallery(e.target.value));

// =============================================================================
// שלב 2 — פתיחת העורך לתבנית נבחרת
// =============================================================================
function openEditor(template) {
  currentTemplate = template;
  fieldValues = {};
  calib = {};
  fieldFonts = {};

  // אתחול ערכי ברירת מחדל מתוך ההגדרה
  template.fields.forEach(f => {
    calib[f.key] = { dy: 0, dx: 0, dsize: 0 };
    fieldFonts[f.key] = f.font || FONTS[0].id;
    if (f.type === "composite") {
      fieldValues[f.key] = {};
      f.parts.forEach(p => { fieldValues[f.key][p.key] = p.value || ""; });
    } else if (f.type === "block") {
      fieldValues[f.key] = {};
      f.lines.forEach(l => { fieldValues[f.key][l.key] = l.value || ""; });
    } else {
      fieldValues[f.key] = f.value || "";
    }
  });

  buildEditorControls(template);

  // טעינת התמונה
  imgReady = false;
  img = new Image();
  img.onload = () => { imgReady = true; render(); };
  img.onerror = () => {
    $("imgError").style.display = "block";
  };
  $("imgError").style.display = "none";
  img.src = "templates/" + template.image;

  galleryView.classList.remove("active");
  editorView.classList.add("active");
  $("editorTitle").textContent = template.title;
  window.scrollTo(0, 0);
}

// בניית שדות הקלט בעורך לפי הגדרת התבנית
function buildEditorControls(template) {
  const box = $("fieldControls");
  box.innerHTML = "";

  template.fields.forEach(f => {
    const group = document.createElement("div");
    group.className = "field-group";

    if (f.type === "composite") {
      group.innerHTML = `<div class="field-group-title">${f.label}</div>`;
      f.parts.forEach(p => {
        const row = document.createElement("div");
        row.className = "part-row";
        row.innerHTML = `
          <div class="part-txt">
            <label>${p.label}</label>
            <input type="text" data-field="${f.key}" data-part="${p.key}" value="${p.value || ""}">
          </div>`;
        row.querySelector("input").addEventListener("input", e => {
          fieldValues[f.key][p.key] = e.target.value;
          render();
        });
        group.appendChild(row);
      });
    } else if (f.type === "block") {
      group.innerHTML = `<div class="field-group-title">${f.label}</div>`;
      f.lines.forEach(l => {
        const row = document.createElement("div");
        row.className = "part-row";
        row.innerHTML = `
          <div class="part-txt">
            <label>${l.label}</label>
            <input type="text" data-field="${f.key}" data-line="${l.key}" value="${l.value || ""}">
          </div>`;
        row.querySelector("input").addEventListener("input", e => {
          fieldValues[f.key][l.key] = e.target.value;
          render();
        });
        group.appendChild(row);
      });
    } else {
      group.innerHTML = `
        <label>${f.label}</label>
        <input type="text" data-field="${f.key}" value="${f.value || ""}">`;
      group.querySelector("input").addEventListener("input", e => {
        fieldValues[f.key] = e.target.value;
        render();
      });
    }

    // מחווני מיקום וגודל מלאים לכל שדה
    addFullControls(group, f);

    box.appendChild(group);
  });

  // אין יותר פאנל כיול נסתר נפרד — הכל גלוי לכל שדה
  $("calibSection").style.display = "none";
}

// מוסיף בורר פונט לקבוצת שדה
function addFontPicker(group, f) {
  const row = document.createElement("div");
  row.className = "font-row";
  const opts = FONTS.map(ft =>
    `<option value="${ft.id}" ${ (fieldFonts[f.key]===ft.id) ? "selected":"" }>${ft.label}</option>`
  ).join("");
  row.innerHTML = `<label>פונט</label><select data-font="${f.key}">${opts}</select>`;
  row.querySelector("select").addEventListener("change", e => {
    fieldFonts[f.key] = e.target.value;
    render();
  });
  group.appendChild(row);
}

// מוסיף את כל המחוונים לשדה: גובה, אופקי, גודל, פונט, (ולסרט: עיגול)
function addFullControls(group, f) {
  // פותחים אזור מחוונים מתקפל כדי לא להעמיס
  const details = document.createElement("details");
  details.className = "field-sliders";
  details.innerHTML = `<summary>⚙ מיקום, גודל ופונט</summary>`;

  const mk = (lbl, min, max, init, oninput) => {
    const r = document.createElement("div");
    r.className = "slider-row";
    r.innerHTML = `<label>${lbl}</label>
      <input type="range" min="${min}" max="${max}" value="${init}">
      <span class="sv">${init}</span>`;
    const s = r.querySelector("input"), v = r.querySelector(".sv");
    s.addEventListener("input", e => { v.textContent = e.target.value; oninput(+e.target.value); render(); });
    details.appendChild(r);
  };

  mk("גובה",  -200, 200, 0, val => calib[f.key].dy = val);
  mk("אופקי", -300, 300, 0, val => calib[f.key].dx = val);
  mk("גודל",  -40,  80,  0, val => calib[f.key].dsize = val);
  if (f.type === "block") {
    // מרווח בין שורות הכתובת (אחוז מגובה השורה)
    const initLH = Math.round((f.lineHeight || 1.4) * 100);
    mk("מרווח", 90, 220, initLH, val => { f.lineHeight = val / 100; });
  }
  if (f.arc !== undefined) {
    mk("עיגול", -20, 120, f.arc, val => { f.arc = val; });
  }

  // בורר צבע
  const colorRow = document.createElement("div");
  colorRow.className = "font-row";
  colorRow.innerHTML = `<label>צבע</label>
    <input type="color" value="${f.color || '#1f3a5f'}" style="flex:1;height:34px;border:1.5px solid var(--line);border-radius:5px;background:#fff;cursor:pointer">`;
  colorRow.querySelector("input").addEventListener("input", e => {
    f.color = e.target.value; render();
  });
  details.appendChild(colorRow);

  // בורר פונט בתוך אותו אזור
  const fontRow = document.createElement("div");
  fontRow.className = "font-row";
  const opts = FONTS.map(ft =>
    `<option value="${ft.id}" ${ (fieldFonts[f.key]===ft.id) ? "selected":"" }>${ft.label}</option>`
  ).join("");
  fontRow.innerHTML = `<label>פונט</label><select>${opts}</select>`;
  fontRow.querySelector("select").addEventListener("change", e => {
    fieldFonts[f.key] = e.target.value; render();
  });
  details.appendChild(fontRow);

  group.appendChild(details);
}

// בניית פקדי כיול (לשלב הקמה)
function buildCalibration(template) {
  const box = $("calibControls");
  box.innerHTML = "";
  template.fields.forEach(f => {
    const wrap = document.createElement("div");
    wrap.className = "calib-block";
    wrap.innerHTML = `<div class="calib-label">${f.label}</div>`;
    const mk = (lbl, key, min, max) => {
      const r = document.createElement("div");
      r.className = "calib-row";
      r.innerHTML = `<label>${lbl}</label>
        <input type="range" min="${min}" max="${max}" value="0">
        <span class="cv">0</span>`;
      const slider = r.querySelector("input");
      const span = r.querySelector(".cv");
      slider.addEventListener("input", e => {
        calib[f.key][key] = +e.target.value;
        span.textContent = e.target.value;
        render();
      });
      wrap.appendChild(r);
    };
    mk("גובה", "dy", -150, 150);
    mk("אופקי", "dx", -200, 200);
    mk("גודל", "dsize", -40, 40);
    box.appendChild(wrap);
  });

  // כפתור להעתקת ערכי הכיול (עוזר בשלב הקמת תבנית)
  const copyBtn = document.createElement("button");
  copyBtn.className = "btn-ghost small-btn";
  copyBtn.textContent = "📋 העתק ערכי מיקום מעודכנים";
  copyBtn.onclick = () => copyCalibratedValues(template);
  box.appendChild(copyBtn);
}

// =============================================================================
// שלב 3 — רינדור על הקנבס
// =============================================================================
function render() {
  if (!currentTemplate) return;
  paint($("canvas"), 0.18);
}

function paint(canvas, scale) {
  const t = currentTemplate;
  const ctx = canvas.getContext("2d");
  canvas.width = t.width * scale;
  canvas.height = t.height * scale;

  if (imgReady) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";

  t.fields.forEach(f => {
    const c = calib[f.key] || { dy: 0, dx: 0, dsize: 0 };
    const y = (t.height * f.yRatio + c.dy) * scale;
    const cx = (t.width * (f.xRatio ?? 0.5) + c.dx) * scale;
    const font = fontCss(fieldFonts[f.key] || f.font);
    ctx.fillStyle = f.color || "#000";

    if (f.type === "composite") {
      drawComposite(ctx, f, scale, cx, y, c.dsize, font);
    } else if (f.type === "block") {
      drawBlock(ctx, f, scale, cx, y, c.dsize, font);
    } else {
      const size = (t.height * f.sizeRatio + c.dsize) * scale;
      const text = fieldValues[f.key] || "";
      if (f.arc) {
        // טקסט מעוגל על קשת (לסרט/באנר). arc = עומק העיגול (בפיקסלים, חיובי=קמור כלפי מעלה).
        drawArcText(ctx, text, cx, y, size, f.weight || 700, font, f.arc * scale);
      } else {
        ctx.font = `${f.weight || 400} ${size}px ${font}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, cx, y);
      }
    }
  });
}

// ציור טקסט מעוגל על קשת מעודנת (במקביל לעקומת הבאנר), RTL.
// arcDepth = כמה הקשת "שוקעת" באמצע (פיקסלים). 0 = ישר.
function drawArcText(ctx, text, cx, y, size, weight, font, arcDepth) {
  if (!text) return;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // מודדים רוחב כל תו
  const chars = [...text];
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0);
  if (total === 0) return;

  // הקשת: פרבולה רדודה. נקודת אמצע יורדת ב-arcDepth, הקצוות עולים.
  // עבור RTL מציירים מימין לשמאל.
  let cursor = cx + total / 2;   // קצה ימני
  chars.forEach((ch, i) => {
    const w = widths[i];
    const charCenter = cursor - w / 2;
    // מיקום יחסי מהמרכז: -1 (ימין) .. +1 (שמאל)
    const rel = (charCenter - cx) / (total / 2);
    // גובה לפי פרבולה: באמצע 0, בקצוות arcDepth כלפי מעלה
    const dy = arcDepth * (rel * rel) - arcDepth; // -arcDepth באמצע, 0 בקצוות
    // זווית השיפוע (נגזרת הפרבולה) כדי לסובב כל תו במקביל לקשת
    const slope = (2 * arcDepth * rel) / (total / 2);
    const angle = Math.atan(slope);
    ctx.save();
    ctx.translate(charCenter, y + dy);
    ctx.rotate(angle);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    cursor -= w;
  });
}

// ציור בלוק רב-שורתי (לדוגמה: כתובת). יישור לפי align, שורות זו מתחת לזו.
function drawBlock(ctx, f, scale, cx, y, dsize, font) {
  const t = currentTemplate;
  const size = (t.height * f.sizeRatio + dsize) * scale;
  const lineH = size * (f.lineHeight || 1.35);
  const align = f.align || "right";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.font = `${f.weight || 400} ${size}px ${font}`;

  const lines = f.lines.map(l => fieldValues[f.key][l.key] || "");
  let anchorX = cx;
  if (align === "right") {
    anchorX = (t.width * (f.xRatio ?? 0.9)) * scale + (calib[f.key]?.dx || 0) * scale;
  }
  // עבור center / left — anchorX נשאר cx (שכבר כולל את היסט ה-dx)

  lines.forEach((text, i) => {
    if (!text) return;
    ctx.fillText(text, anchorX, y + i * lineH);
  });
}

// ציור שורה מורכבת (חלקים בגדלים שונים, ממורכזת כקבוצה, RTL)
function drawComposite(ctx, f, scale, cx, y, dsize, font) {
  const t = currentTemplate;
  const gap = (t.width * (f.gapRatio || 0.006)) * scale;
  ctx.textBaseline = "middle";

  const parts = f.parts
    .map(p => ({
      t: fieldValues[f.key][p.key] || "",
      s: (t.height * p.sizeRatio + dsize) * scale
    }))
    .filter(p => p.t);

  if (!parts.length) return;

  let total = 0;
  parts.forEach((p, i) => {
    ctx.font = `${f.weight || 900} ${p.s}px ${font}`;
    p.w = ctx.measureText(p.t).width;
    total += p.w;
    if (i < parts.length - 1) total += gap;
  });

  ctx.textAlign = "right";
  let cursor = cx + total / 2;
  const arcDepth = (f.arc || 0) * scale;
  parts.forEach((p, i) => {
    ctx.font = `${f.weight || 900} ${p.s}px ${font}`;
    if (arcDepth) {
      // ציור החלק על קשת: מחשבים מיקום אופקי יחסי וגובה פרבולי
      const partCenter = cursor - p.w / 2;
      const rel = (partCenter - cx) / (total / 2);
      const dyArc = arcDepth * (rel * rel) - arcDepth;
      const slope = (2 * arcDepth * rel) / (total / 2);
      ctx.save();
      ctx.translate(partCenter, y + dyArc);
      ctx.rotate(Math.atan(slope));
      ctx.textAlign = "center";
      ctx.fillText(p.t, 0, 0);
      ctx.restore();
      ctx.textAlign = "right";
    } else {
      ctx.fillText(p.t, cursor, y);
    }
    cursor -= p.w;
    if (i < parts.length - 1) cursor -= gap;
  });
}

// =============================================================================
// הורדה באיכות מלאה
// =============================================================================
function download() {
  const hi = document.createElement("canvas");
  paint(hi, 1);
  // שם הקובץ לפי החלק העיקרי של שורת השם הראשונה אם קיים
  let fname = currentTemplate.title;
  const nameField = currentTemplate.fields.find(f => f.type === "composite");
  if (nameField && fieldValues[nameField.key]) {
    const main = Object.values(fieldValues[nameField.key]).join(" ").trim();
    if (main) fname = main;
  }
  const a = document.createElement("a");
  a.download = "תעודה-" + fname.replace(/\s+/g, "-") + ".png";
  a.href = hi.toDataURL("image/png");
  a.click();
}

// =============================================================================
// כלי עזר: העתקת ערכי מיקום מכוילים (לשלב הקמת תבנית חדשה)
// =============================================================================
function copyCalibratedValues(template) {
  const lines = [];
  template.fields.forEach(f => {
    const c = calib[f.key];
    const newY = (f.yRatio + c.dy / template.height).toFixed(4);
    const newX = ((f.xRatio ?? 0.5) + c.dx / template.width).toFixed(4);
    lines.push(`שדה "${f.label}": yRatio: ${newY}, xRatio: ${newX}` +
      (c.dsize ? `  (שינוי גודל: ${c.dsize > 0 ? "+" : ""}${c.dsize})` : ""));
  });
  const text = lines.join("\n");
  navigator.clipboard.writeText(text).then(
    () => alert("הערכים הועתקו:\n\n" + text + "\n\nהדביקי אותם ב-templates.js"),
    () => prompt("העתיקי ידנית:", text)
  );
}

// =============================================================================
// ניווט
// =============================================================================
function backToGallery() {
  editorView.classList.remove("active");
  galleryView.classList.add("active");
}

// ---- חיבור כפתורים ----
$("backBtn").onclick = backToGallery;
$("downloadBtn").onclick = download;
$("copyValuesBtn").onclick = () => { if (currentTemplate) copyCalibratedValues(currentTemplate); };

// ---- אתחול ----
buildGallery();
