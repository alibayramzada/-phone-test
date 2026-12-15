// Diaqnostika: yüklənmiş faylları files.json ilə müqayisə edir. Heç nə göndərmir/yükləmir (yalnız öz saytından oxuyur).
const $ = id => document.getElementById(id);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function run() {
  const info = $("info"), list = $("list"), sum = $("sum"); list.textContent = ""; sum.textContent = "Yoxlanır…";
  const here = new URL(".", location.href);
  info.textContent = "";
  const p1 = document.createElement("p"); p1.textContent = "Qovluq ünvanı: " + here.href; info.appendChild(p1);
  const p2 = document.createElement("p"); p2.textContent = "Service Worker: " + ("serviceWorker" in navigator ? ((await navigator.serviceWorker.getRegistrations()).length + " qeydiyyat") : "dəstəklənmir"); info.appendChild(p2);
  let man; try { const r = await fetch("files.json?x=" + Date.now(), { cache: "no-store" }); if (!r.ok) throw new Error("HTTP " + r.status); man = await r.json(); }
  catch (e) { sum.className = "bad"; sum.textContent = "files.json oxunmadı (" + e.message + "). Bu faylı da yükləməlisiniz; ya da bu səhifə səhv qovluqdadır."; return; }
  let bad = 0, n = 0;
  for (const f of man.files) {
    n++; const li = document.createElement("li"); let msg = "", ok = false;
    try { const r = await fetch(f.path + "?x=" + Date.now(), { cache: "no-store", method: f.lazy ? "HEAD" : "GET" });
      if (!r.ok) msg = "YOXDUR (HTTP " + r.status + ")";
      else if (f.lazy) ok = true;
      else { const b = await r.arrayBuffer(); const h = hex(await crypto.subtle.digest("SHA-256", b));
        if (b.byteLength !== f.size) msg = "ÖLÇÜ fərqlidir (" + b.byteLength + " ≠ " + f.size + ") — fayl başqa versiyadandır";
        else if (h !== f.sha256) msg = "MƏZMUN fərqlidir — fayl başqa versiyadandır"; else ok = true; } }
    catch (e) { msg = "oxunmadı: " + e.message; }
    if (!ok) bad++; li.className = ok ? "ok" : "bad"; li.textContent = (ok ? "✔ " : "✖ ") + f.path + (ok ? "" : " — " + msg); list.appendChild(li);
  }
  sum.className = bad ? "bad" : "ok";
  sum.textContent = bad ? bad + " fayl problemlidir (cəmi " + n + "). ✖ olanları yenidən yükləyin (versiya: " + man.appVersion + ", build " + man.buildVersion + ")." : "Hamısı düzgündür: " + n + "/" + n + " fayl (versiya " + man.appVersion + ").";
}
$("go").onclick = run;
$("clean").onclick = async () => { try { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) if (k.startsWith("ab-") || k.startsWith("bb-")) await caches.delete(k); alert("Köhnə Service Worker və tətbiq keşi silindi (tələbə datası və lab keşi toxunulmadı). İndi tətbiq səhifəsini yeniləyin."); } catch (e) { alert("Alınmadı: " + e.message); } };
run();
