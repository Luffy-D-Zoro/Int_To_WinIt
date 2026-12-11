import { extractText, getDocumentProxy } from "unpdf";

export async function extractPdf(file) {
  if (!file?.buffer?.length) {
    throw new Error(`Could not extract text from ${file?.originalname || "uploaded PDF"}: The file is empty.`);
  }

  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(file.buffer));
    const { totalPages, text: extractedText } = await extractText(pdf, { mergePages: true });
    const text = extractedText?.trim();

    if (!text) {
      throw new Error("No readable text was found. The PDF may be scanned or image-only.");
    }

    return {
      filename: file.originalname,
      text,
      pageCount: totalPages || pdf.numPages || null,
      size: file.size,
    };
  } catch (error) {
    throw new Error(`Could not extract text from ${file.originalname}: ${error.message}`);
  } finally {
    await pdf?.destroy?.().catch(() => {});
  }
}

export async function extractPdfs(files) {
  return Promise.all(files.map(extractPdf));
}

export function combineDocumentText(documents) {
  return documents
    .map(
      (document, index) =>
        `\n===== DOCUMENT ${index + 1}: ${document.filename} =====\n${document.text}\n===== END DOCUMENT: ${document.filename} =====`,
    )
    .join("\n");
}
