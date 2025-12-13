import fs from "fs";
import path from "path";
import { PDFDocument } from "pdf-lib";

const NAME_FILES_OUTPUT = {
  singlePage: "one_merged.pdf",
  multiplePages: "merged.pdf",
};

const folderPath = "./pdfs";
const isSinglePage = process.argv.includes("-on-single-page");
const outputFile = isSinglePage
  ? path.join(folderPath, NAME_FILES_OUTPUT.singlePage)
  : path.join(folderPath, NAME_FILES_OUTPUT.multiplePages);

async function arrangeOnSingleLandscapePage(mergedPdf) {
  const pages = mergedPdf.getPages();

  if (pages.length === 0) return mergedPdf;

  const finalPdf = await PDFDocument.create();

  const pageWidth = 842;
  const pageHeight = 595;

  const singlePage = finalPdf.addPage([pageWidth, pageHeight]);

  const cols = Math.ceil(Math.sqrt(pages.length));
  const rows = Math.ceil(pages.length / cols);

  const smallWidth = pageWidth / cols;
  const smallHeight = pageHeight / rows;

  for (let i = 0; i < pages.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);

    const [embeddedPage] = await finalPdf.embedPdf(mergedPdf, [i]);

    const originalWidth = pages[i].getWidth();
    const originalHeight = pages[i].getHeight();
    const scale =
      Math.min(smallWidth / originalWidth, smallHeight / originalHeight) * 0.95;

    const x = col * smallWidth + (smallWidth - originalWidth * scale) / 2;
    const y =
      pageHeight -
      (row + 1) * smallHeight +
      (smallHeight - originalHeight * scale) / 2;

    singlePage.drawPage(embeddedPage, {
      x: x,
      y: y,
      width: originalWidth * scale,
      height: originalHeight * scale,
    });
  }

  return finalPdf;
}

async function mergePDFs() {
  const files = fs
    .readdirSync(folderPath)
    .filter((f) => f.toLowerCase().endsWith(".pdf"))
    .sort();

  if (files.length === 0) {
    console.log("❌ У папці немає PDF-файлів");
    return;
  }

  const mergedPdf = await PDFDocument.create();

  let pageCount = 0;

  for (const file of files) {
    if (
      file === NAME_FILES_OUTPUT.singlePage ||
      file === NAME_FILES_OUTPUT.multiplePages
    ) {
      continue;
    }

    const filePath = path.join(folderPath, file);
    const pdfBytes = fs.readFileSync(filePath);
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
    pageCount += 1;
    console.log(`✅ Додано: ${file}`);
  }

  console.log(`📄 Всього сторінок: ${mergedPdf.getPageCount()}`);

  let finalPdf;

  if (isSinglePage) {
    finalPdf = await arrangeOnSingleLandscapePage(mergedPdf);
    console.log("🔄 Розміщення на одному альбомному листку...");
  } else {
    finalPdf = mergedPdf;
  }

  const mergedBytes = await finalPdf.save();
  fs.writeFileSync(outputFile, mergedBytes);

  console.log(`🎉 Об'єднано ${pageCount} файлів у "${outputFile}"`);
}

mergePDFs().catch(console.error);
