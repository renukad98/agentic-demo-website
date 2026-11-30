export function initPrivacyPolicy(link) {
  const document = link.ownerDocument;
  const dialog = document.createElement("dialog");
  if (typeof dialog.showModal !== "function") return;

  dialog.className = "privacy-policy-dialog";
  dialog.setAttribute("aria-labelledby", "privacy-policy-title");
  dialog.innerHTML = `
    <h2 id="privacy-policy-title">Privacy Policy</h2>
    <div class="privacy-policy-copy" role="region" aria-label="Policy text" tabindex="0">
      <p role="status">Loading privacy information…</p>
    </div>
    <form method="dialog"><button type="submit">Close</button></form>
  `;
  link.setAttribute("aria-haspopup", "dialog");
  document.body.append(dialog);

  const copy = dialog.querySelector(".privacy-policy-copy");
  const close = dialog.querySelector("button");
  let loaded = false;
  let loading = false;

  async function loadCopy() {
    if (loaded || loading) return;
    loading = true;
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error("Privacy Notice unavailable");
      const notice = new document.defaultView.DOMParser().parseFromString(
        await response.text(),
        "text/html",
      );
      const sections = notice.querySelectorAll(
        "article.legal > p, article.legal > h2",
      );
      if (!sections.length) throw new Error("Privacy Notice missing");
      copy.replaceChildren(
        ...Array.from(sections, (section) => {
          const element = document.createElement(
            section.localName === "h2" ? "h3" : "p",
          );
          element.textContent = section.textContent;
          return element;
        }),
      );
      loaded = true;
    } catch {
      const fallback = document.createElement("a");
      fallback.href = link.href;
      fallback.textContent = "Read the Privacy Notice";
      copy.replaceChildren(fallback);
    } finally {
      loading = false;
    }
  }

  link.addEventListener("click", (event) => {
    if (
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (dialog.open) return;
    dialog.showModal();
    copy.scrollTop = 0;
    close.focus();
    void loadCopy();
  });

  dialog.addEventListener("close", () => link.focus());
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const first = copy;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      close.focus();
    } else if (!event.shiftKey && document.activeElement === close) {
      event.preventDefault();
      first.focus();
    }
  });
}
