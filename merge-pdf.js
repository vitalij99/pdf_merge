import fs from "fs";
import path from "path";
import { PDFDocument } from "pdf-lib";

const folderPath = process.argv[2] || "./pdfs"; // отримує шлях із аргументів
const outputFile = path.join(folderPath, "merged.pdf");
console.log("argv", process.argv);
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

  for (const file of files) {
    const filePath = path.join(folderPath, file);
    const pdfBytes = fs.readFileSync(filePath);
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
    console.log(`✅ Додано: ${file}`);
  }

  const mergedBytes = await mergedPdf.save();
  fs.writeFileSync(outputFile, mergedBytes);

  console.log(`🎉 Об'єднано ${files.length} файлів у "${outputFile}"`);
}

mergePDFs().catch(console.error);
