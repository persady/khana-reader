const $ = (id) => document.getElementById(id);
const defaults = { font: "Vazirmatn", size: 19, line: 2, theme: "auto" };
let settings = { ...defaults };

function apply() {
  const s = document.documentElement.style;
  s.setProperty("--font", settings.font);
  s.setProperty("--size", settings.size + "px");
  s.setProperty("--line", settings.line);
  document.documentElement.dataset.theme = settings.theme;
  for (const k in defaults) $(k).value = settings[k];
}

async function loadCustom(dataUrl) {
  const face = new FontFace("Custom", `url(${dataUrl})`);
  await face.load();
  document.fonts.add(face);
}

async function getArticle() {
  const id = new URLSearchParams(location.search).get("id");
  const cached = sessionStorage.getItem(id);
  if (cached) return JSON.parse(cached);
  const a = await browser.runtime.sendMessage({ id });
  if (a) { try { sessionStorage.setItem(id, JSON.stringify(a)); } catch {} }
  return a;
}

(async () => {
  const stored = await browser.storage.local.get(["settings", "customFont"]);
  Object.assign(settings, stored.settings);
  if (stored.customFont) await loadCustom(stored.customFont).catch(() => {});
  apply();

  const a = await getArticle();
  if (!a) { $("title").textContent = "متن در دسترس نیست. برگردید و دوباره حالت مطالعه را بزنید."; return; }
  document.title = a.title;
  $("title").textContent = a.title;
  $("byline").textContent = a.byline || "";
  const persian = (a.content.match(/[\u0600-\u06FF]/g) || []).length >
                  (a.content.replace(/<[^>]*>/g, "").length * 0.3);
  document.querySelector("main").dir = a.dir || (persian ? "rtl" : "ltr");
  $("content").innerHTML = DOMPurify.sanitize(a.content, { FORBID_TAGS: ["style", "form"], FORBID_ATTR: ["style"] });
})();

$("back").onclick = () => history.back();
$("toggle").onclick = () => {
  $("panel").hidden = !$("panel").hidden;
  $("toggle").setAttribute("aria-expanded", !$("panel").hidden);
};
for (const k in defaults) $(k).oninput = (e) => {
  settings[k] = e.target.value;
  apply();
  browser.storage.local.set({ settings });
};
$("file").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      await loadCustom(reader.result);
      settings.font = "Custom";
      apply();
      await browser.storage.local.set({ settings, customFont: reader.result });
      $("msg").textContent = "فونت اضافه شد.";
    } catch {
      $("msg").textContent = "این فایل فونت خوانده نشد. یک فایل ttf یا woff2 انتخاب کنید.";
    }
  };
  reader.readAsDataURL(file);
};
