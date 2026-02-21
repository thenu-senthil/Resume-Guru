import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { parseResumeFile } from '../services/parseResume.js';
import { fetchJobDescriptionFromUrl } from '../services/fetchJob.js';
import { generateResumeAndCoverLetter } from '../services/ai.js';
import { generateAllFormats } from '../services/generateDocuments.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const resumeRoutes = Router();
const outDir = path.join(__dirname, '../../uploads/generated');

resumeRoutes.post('/generate', async (req, res) => {
  try {
    let resumeText = (req.body.resumeText || '').trim();
    const jobUrl = (req.body.jobUrl || '').trim();
    let jobDescription = (req.body.jobDescription || '').trim();
    const roleTitle = (req.body.roleTitle || '').trim() || 'the target role';

    if (!resumeText && !req.files?.resumeFile?.[0]) {
      return res.status(400).json({ error: 'Provide either resume text or upload a resume file (PDF, DOC, DOCX).' });
    }

    if (req.files?.resumeFile?.[0]) {
      resumeText = await parseResumeFile(req.files.resumeFile[0].path);
      fs.unlink(req.files.resumeFile[0].path, () => {});
    }

    if (jobUrl) {
      try {
        jobDescription = await fetchJobDescriptionFromUrl(jobUrl);
      } catch (e) {
        return res.status(400).json({ error: 'Could not fetch job description from URL. Try pasting it instead.' });
      }
    }

    if (!jobDescription) {
      return res.status(400).json({ error: 'Provide either a job posting URL or paste the job description.' });
    }

    const { improvedResume, coverLetter } = await generateResumeAndCoverLetter(resumeText, jobDescription, roleTitle);
    const baseId = 'rg-' + Date.now();
    const files = await generateAllFormats(improvedResume, coverLetter, baseId);

    res.json({
      success: true,
      resumeText: improvedResume,
      coverLetterText: coverLetter,
      downloads: {
        resume: {
          docx: `/api/download/${baseId}/resume/docx`,
          pdf: `/api/download/${baseId}/resume/pdf`
        },
        coverLetter: {
          docx: `/api/download/${baseId}/cover-letter/docx`,
          pdf: `/api/download/${baseId}/cover-letter/pdf`
        }
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message || 'Generation failed. Make sure OPENAI_API_KEY is set.'
    });
  }
});

resumeRoutes.get('/download/:id/:type/:format', (req, res) => {
  const { id, type, format } = req.params;
  if (!['resume', 'cover-letter'].includes(type) || !['docx', 'pdf'].includes(format)) {
    return res.status(400).send('Invalid download type or format.');
  }
  const suffix = type === 'cover-letter' ? 'cover-letter' : 'resume';
  const ext = format;
  const filename = `${id}-${suffix}.${ext}`;
  const filePath = path.join(outDir, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('File not found or expired.');
  }
  const downloadName = type === 'cover-letter' ? `Resume-Guru-Cover-Letter.${ext}` : `Resume-Guru-Resume.${ext}`;
  res.download(filePath, downloadName, () => {
    setTimeout(() => {
      try { fs.unlinkSync(filePath); } catch (_) {}
    }, 5000);
  });
});
