export function fileNameFor(title: string, extension: string) {
  const name = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim();
  return `${name || "Untitled document"}.${extension}`;
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function printWithTitle(title: string) {
  const previous = document.title;
  window.addEventListener("afterprint", () => (document.title = previous), { once: true });
  document.title = title;
  window.print();
}
