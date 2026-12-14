/**
 * Festivite — validação, upload, pré-visualização e exportação.
 * Os dados são processados localmente e não são enviados a um servidor.
 */
(() => {
  "use strict";
  const form = document.querySelector(".invite-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const fileInput = $("invite-image");
  const uploadArea = document.querySelector(".upload-area");
  const MAX_SIZE = 5 * 1024 * 1024;
  const TYPES = ["image/png", "image/jpeg", "image/webp"];
  let imageData = "";

  // Cria a área de pré-visualização sem exigir alterações na marcação original.
  const previewSection = document.createElement("section");
  previewSection.className = "preview-section";
  previewSection.hidden = true;
  previewSection.innerHTML = `
    <h2 id="preview-heading">Prévia do convite</h2>
    <article class="invite-preview" aria-labelledby="preview-heading">
      <img id="preview-image" alt="Imagem do evento" hidden>
      <div class="preview-content">
        <p class="kicker" id="preview-kicker"></p>
        <h3 id="preview-title"></h3>
        <p id="preview-description"></p>
        <div class="preview-details">
          <p><strong>Data e horário</strong><span id="preview-date"></span></p>
          <p><strong>Local</strong><span id="preview-location"></span></p>
          <p><strong>Contato</strong><span id="preview-contact"></span></p>
        </div>
        <p id="preview-theme"></p>
      </div>
    </article>
    <div class="preview-actions">
      <button class="submit-button" id="download-invite" type="button">Baixar convite (HTML)</button>
      <button class="secondary-button" id="share-invite" type="button">Compartilhar convite</button>
    </div>
    <button class="secondary-button" id="edit-invite" type="button">Editar informações</button>
    <p class="field-hint">O convite é gerado localmente no navegador. Nenhum dado é enviado a um servidor.</p>`;
  form.appendChild(previewSection);

  const feedback = document.createElement("p");
  feedback.className = "form-feedback";
  feedback.id = "form-feedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");
  form.querySelector(".submit-button")?.before(feedback);

  function val(id) { return ($(id)?.value || "").trim(); }
  function dateBR(value) {
    if (!value) return "";
    const [year, month, day] = value.split("-").map(Number);
    return new Intl.DateTimeFormat("pt-BR").format(new Date(year, month - 1, day));
  }
  function data() {
    return {
      title: val("event-name"), type: val("event-type"), date: dateBR(val("event-date")),
      time: val("event-time"), address: val("event-address"), city: val("event-city"),
      state: val("event-state"), description: val("event-description"),
      color: form.querySelector('[name="mainColor"]:checked')?.value || "#9F7AFF",
      theme: form.querySelector('[name="theme"]:checked')?.value || "Aniversário",
      contact: val("contact-name"), email: val("contact-email"), phone: val("contact-phone")
    };
  }
  function message(text, error = false) {
    feedback.textContent = text;
    feedback.classList.toggle("is-error", error);
  }
  function acceptFile(file) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return message("Formato inválido. Escolha PNG, JPG ou WebP.", true);
    if (file.size > MAX_SIZE) return message("A imagem ultrapassa o limite de 5 MB.", true);
    const reader = new FileReader();
    reader.onload = () => {
      imageData = String(reader.result || "");
      let image = uploadArea.querySelector(".image-preview");
      if (!image) {
        image = document.createElement("img");
        image.className = "image-preview";
        image.alt = "Prévia da imagem selecionada";
        uploadArea.appendChild(image);
      }
      image.src = imageData;
      const label = uploadArea.querySelector("strong");
      if (label) label.textContent = file.name;
      message("Imagem carregada com sucesso.");
    };
    reader.onerror = () => message("Não foi possível ler a imagem.", true);
    reader.readAsDataURL(file);
  }
  fileInput?.addEventListener("change", () => acceptFile(fileInput.files[0]));

  // Realça a área durante o arraste e valida o arquivo solto.
  ["dragenter", "dragover"].forEach(type => uploadArea?.addEventListener(type, event => {
    event.preventDefault(); uploadArea.classList.add("is-dragging");
  }));
  ["dragleave", "drop"].forEach(type => uploadArea?.addEventListener(type, event => {
    event.preventDefault(); uploadArea.classList.remove("is-dragging");
  }));
  uploadArea?.addEventListener("drop", event => acceptFile(event.dataTransfer?.files?.[0]));

  function render(d) {
    const location = [d.address, [d.city, d.state].filter(Boolean).join(" — ")].filter(Boolean).join(", ");
    $("preview-kicker").textContent = d.type.toLocaleUpperCase("pt-BR") + " · VOCÊ ESTÁ CONVIDADO(A)";
    $("preview-title").textContent = d.title;
    $("preview-description").textContent = d.description || "Será um prazer celebrar este momento com você!";
    $("preview-date").textContent = [d.date, d.time].filter(Boolean).join(" às ");
    $("preview-location").textContent = location;
    $("preview-contact").textContent = [d.contact, d.phone, d.email].filter(Boolean).join(" · ");
    $("preview-theme").textContent = "Tema: " + d.theme;
    const image = $("preview-image");
    image.hidden = !imageData;
    if (imageData) image.src = imageData;
    form.querySelector(".invite-preview").style.setProperty("--invite-accent", d.color);
    previewSection.hidden = false;
    previewSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Bloqueia o envio se algum campo obrigatório ou o aceite estiver inválido.
  form.addEventListener("submit", event => {
    event.preventDefault();
    const required = [...form.querySelectorAll("[required]")];
    const invalid = required.find(field => field.type === "checkbox" ? !field.checked : !field.value.trim() || !field.checkValidity());
    if (invalid) {
      message("Revise os campos obrigatórios e confirme a autorização para continuar.", true);
      invalid.focus();
      invalid.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    message("Convite pronto! Confira a prévia abaixo.");
    render(data());
  });

  // Escapa texto digitado antes de montar o documento HTML exportado.
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[char]);
  }
  function buildHTML(d) {
    const location = [d.address, [d.city, d.state].filter(Boolean).join(" — ")].filter(Boolean).join(", ");
    const rows = [["Data e horário", [d.date, d.time].filter(Boolean).join(" às ")],
      ["Local", location], ["Contato", [d.contact, d.phone, d.email].filter(Boolean).join(" · ")]];
    const details = rows.map(([label, value]) => value ? `<p><b>${escapeHTML(label)}:</b> ${escapeHTML(value)}</p>` : "").join("");
    const image = imageData ? `<img class="event-image" src="${imageData}" alt="Imagem do evento">` : "";
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(d.title)} — Festivite</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:28px 14px;display:grid;place-items:center;background:#100d19;color:#f8f5ff;font-family:Arial,sans-serif}.card{--accent:${d.color};width:min(100%,620px);overflow:hidden;border:1px solid #403650;border-radius:24px;background:#201a2d;box-shadow:0 24px 70px #0008}.event-image{display:block;width:100%;max-height:300px;object-fit:cover}.content{padding:clamp(24px,6vw,48px);text-align:center}.kicker{color:var(--accent);font-size:.8rem;font-weight:bold;letter-spacing:.12em}h1{font-size:clamp(2rem,7vw,3.4rem);overflow-wrap:anywhere}.description{color:#d1c8df;line-height:1.7}.details{margin:28px 0;padding:20px;border-radius:14px;background:#ffffff0b;text-align:left;line-height:1.6}.details b{color:var(--accent)}.theme{color:#bdb1ce}</style></head><body><main class="card">${image}<div class="content"><p class="kicker">${escapeHTML(d.type)} · VOCÊ ESTÁ CONVIDADO(A)</p><h1>${escapeHTML(d.title)}</h1><p class="description">${escapeHTML(d.description || "Será um prazer celebrar este momento com você!")}</p><div class="details">${details}</div><p class="theme">Tema: ${escapeHTML(d.theme)} · Criado com Festivite</p></div></main></body></html>`;
  }

  $("download-invite").addEventListener("click", () => {
    const blob = new Blob([buildHTML(data())], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "convite-festivite.html";
    document.body.appendChild(link); link.click(); link.remove();
    URL.revokeObjectURL(url);
  });
  $("share-invite").addEventListener("click", async () => {
    const d = data();
    const text = [d.title, d.type, [d.date, d.time].filter(Boolean).join(" às "), d.address].filter(Boolean).join("\n");
    try {
      if (navigator.share) await navigator.share({ title: d.title, text });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); message("Resumo copiado. Agora você pode compartilhar."); }
      else message("Compartilhamento indisponível neste navegador. Baixe o convite em HTML.", true);
    } catch (error) {
      if (error.name !== "AbortError") message("Não foi possível compartilhar. Tente baixar o convite.", true);
    }
  });
  $("edit-invite").addEventListener("click", () => {
    previewSection.hidden = true;
    $("event-name").focus();
    $("event-name").scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();