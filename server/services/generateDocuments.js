import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType
} from 'docx';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '../../uploads/generated');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function textToDocxParagraphs(text) {
  const lines = text.split(/\n/).filter(Boolean);
  const paragraphs = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      paragraphs.push(new Paragraph({ children: [new TextRun('')], spacing: { after: 120 } }));
      continue;
    }
    const isHeading = /^(PROFESSIONAL SUMMARY|EXPERIENCE|EDUCATION|SKILLS|CERTIFICATIONS|SUMMARY|QUALIFICATIONS|—|--)/i.test(trimmed) ||
      (trimmed.length < 60 && !trimmed.startsWith('-') && !trimmed.match(/^\d+\./));
    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ');
    const content = trimmed.replace(/^[-•]\s*/, '');

    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: content })],
        heading: isHeading ? HeadingLevel.HEADING_2 : undefined,
        bullet: isBullet ? { level: 0 } : undefined,
        spacing: { after: 120 },
        alignment: isBullet ? undefined : AlignmentType.LEFT
      })
    );
  }
  return paragraphs.length ? paragraphs : [new Paragraph({ children: [new TextRun({ text })], spacing: { after: 120 } })];
}

export function createDocx(content, filename) {
  const paragraphs = textToDocxParagraphs(content);
  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({ children: [new TextRun('')], spacing: { after: 200 } }),
        ...paragraphs
      ]
    }]
  });

  const filePath = path.join(outDir, filename);
  return Packer.toBuffer(doc).then(buffer => {
    fs.writeFileSync(filePath, buffer);
    return filePath;
  });
}

export async function createPdf(content, filename) {
  const filePath = path.join(outDir, filename);
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const page = pdfDoc.addPage([612, 792]);
  const { width, height } = page.getSize();
  const margin = 50;
  const lineHeight = 14;
  const titleHeight = 18;
  let y = height - margin;
  let currentPage = page;

  const lines = content.split(/\n/).filter(l => l.trim() !== '');

  for (const line of lines) {
    const trimmed = line.trim();
    if (y < margin + lineHeight) {
      currentPage = pdfDoc.addPage([612, 792]);
      y = height - margin;
    }
    const isHeading = /^(PROFESSIONAL SUMMARY|EXPERIENCE|EDUCATION|SKILLS|CERTIFICATIONS|SUMMARY|QUALIFICATIONS)/i.test(trimmed);
    const fontSize = isHeading ? 12 : 10;
    const fontToUse = isHeading ? boldFont : font;
    currentPage.drawText(trimmed, {
      x: margin,
      y,
      size: fontSize,
      font: fontToUse,
      color: rgb(0, 0, 0)
    });
    y -= (isHeading ? titleHeight : lineHeight);
  }

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(filePath, pdfBytes);
  return filePath;
}

export async function generateAllFormats(resumeText, coverLetterText, baseId) {
  const resumeDocx = path.join(outDir, `${baseId}-resume.docx`);
  const resumePdf = path.join(outDir, `${baseId}-resume.pdf`);
  const letterDocx = path.join(outDir, `${baseId}-cover-letter.docx`);
  const letterPdf = path.join(outDir, `${baseId}-cover-letter.pdf`);

  await createDocx(resumeText, `${baseId}-resume.docx`);
  await createPdf(resumeText, `${baseId}-resume.pdf`);
  await createDocx(coverLetterText, `${baseId}-cover-letter.docx`);
  await createPdf(coverLetterText, `${baseId}-cover-letter.pdf`);

  return {
    resume: { docx: resumeDocx, pdf: resumePdf },
    coverLetter: { docx: letterDocx, pdf: letterPdf }
  };
}
