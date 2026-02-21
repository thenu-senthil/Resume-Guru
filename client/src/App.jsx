import React, { useState } from 'react';
import './App.css';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [jobUrl, setJobUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleResumeFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'doc', 'docx'].includes(ext)) {
        setError('Please upload a PDF, DOC, or DOCX file.');
        return;
      }
      setResumeFile(file);
      setResumeText('');
      setError('');
    }
  };

  const handleGenerate = async () => {
    setError('');
    setResult(null);

    const hasResume = resumeText.trim() || resumeFile;
    const hasJob = jobUrl.trim() || jobDescription.trim();

    if (!hasResume) {
      setError('Please paste your resume or upload a PDF/DOC/DOCX file.');
      return;
    }
    if (!hasJob) {
      setError('Please enter a job posting URL or paste the job description.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    if (resumeText.trim()) formData.append('resumeText', resumeText.trim());
    if (resumeFile) formData.append('resumeFile', resumeFile);
    if (jobUrl.trim()) formData.append('jobUrl', jobUrl.trim());
    if (jobDescription.trim()) formData.append('jobDescription', jobDescription.trim());
    if (roleTitle.trim()) formData.append('roleTitle', roleTitle.trim());

    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const downloadUrl = (path) => `${API_BASE}${path}`;

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">Resume Guru</h1>
        <p className="tagline">Get an ATS-optimized resume and cover letter tailored to your next role.</p>
      </header>

      <main className="main">
        <section className="card input-card">
          <h2>Your resume</h2>
          <p className="hint">Paste formatted text below or upload a file.</p>
          <textarea
            className="textarea"
            placeholder="Paste your resume text here…"
            value={resumeText}
            onChange={(e) => { setResumeText(e.target.value); if (resumeFile) setResumeFile(null); }}
            rows={6}
            disabled={!!resumeFile}
          />
          <div className="upload-row">
            <label className="file-label">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeFileChange}
                className="file-input"
              />
              {resumeFile ? `Uploaded: ${resumeFile.name}` : 'Upload PDF, DOC, or DOCX'}
            </label>
            {resumeFile && (
              <button type="button" className="link-btn" onClick={() => setResumeFile(null)}>
                Clear file
              </button>
            )}
          </div>
        </section>

        <section className="card input-card">
          <h2>Job description</h2>
          <p className="hint">Paste the job description or a public job posting URL.</p>
          <input
            type="url"
            className="input"
            placeholder="https://… (job posting URL)"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
          />
          <span className="or">or paste below</span>
          <textarea
            className="textarea"
            placeholder="Paste the full job description here…"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={5}
          />
          <input
            type="text"
            className="input"
            placeholder="Job title / role (optional)"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
          />
        </section>

        {error && <div className="banner error">{error}</div>}

        <button
          type="button"
          className="btn primary"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? 'Generating…' : 'Generate resume & cover letter'}
        </button>

        {result && (
          <section className="card result-card">
            <h2>Your tailored resume & cover letter</h2>
            <p className="hint">Download in your preferred format.</p>

            <div className="result-block">
              <h3>Resume</h3>
              <div className="download-row">
                <a href={downloadUrl(result.downloads.resume.docx)} download className="btn secondary">
                  Resume (DOCX)
                </a>
                <a href={downloadUrl(result.downloads.resume.pdf)} download className="btn secondary">
                  Resume (PDF)
                </a>
              </div>
              <pre className="preview">{result.resumeText}</pre>
            </div>

            <div className="result-block">
              <h3>Cover letter</h3>
              <div className="download-row">
                <a href={downloadUrl(result.downloads.coverLetter.docx)} download className="btn secondary">
                  Cover letter (DOCX)
                </a>
                <a href={downloadUrl(result.downloads.coverLetter.pdf)} download className="btn secondary">
                  Cover letter (PDF)
                </a>
              </div>
              <pre className="preview">{result.coverLetterText}</pre>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>
          Made with <span className="heart" aria-label="love">❤️</span>
          {' · '}
          All rights go to{' '}
          <a href="https://www.linkedin.com/in/thenusenthil/" target="_blank" rel="noopener noreferrer">
            Thenu Senthil
          </a>
        </p>
      </footer>
    </div>
  );
}
