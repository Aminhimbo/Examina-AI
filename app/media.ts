import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
export async function material(file: File) {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  if (file.type !== "application/pdf") {
    const img = await createImageBitmap(file),
      s = Math.min(1, 1800 / Math.max(img.width, img.height));
    c.width = img.width * s;
    c.height = img.height * s;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    img.close();
    return { source: "", images: [c.toDataURL("image/jpeg", 0.85)] };
  }
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = workerUrl;
  const doc = await pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
  }).promise;
  let source = "",
    images: string[] = [];
  try {
    if (doc.numPages > 80) throw Error("فایل باید حداکثر ۸۰ صفحه باشد.");
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const t = (await page.getTextContent()).items
        .map((x) => ("str" in x ? x.str : ""))
        .join(" ")
        .trim();
      source += t + "\n";
      if (t.length < 35) {
        if (images.length >= 12)
          throw Error("حداکثر ۱۲ صفحهٔ اسکن‌شده پشتیبانی می‌شود.");
        const v = page.getViewport({ scale: 1 }),
          viewport = page.getViewport({
            scale: 1350 / Math.max(v.width, v.height),
          });
        c.width = viewport.width;
        c.height = viewport.height;
        await page.render({ canvas: c, viewport }).promise;
        images.push(c.toDataURL("image/jpeg", 0.8));
      }
    }
    return { source, images };
  } finally {
    await doc.destroy();
  }
}
