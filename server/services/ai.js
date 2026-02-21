import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_GUIDANCE = `You are an expert resume and cover letter coach. Apply these rules when generating content:

1. Spot the Flaws: Highlight weak areas, overused buzzwords, and missing metrics. Be honest.
2. Rewrite for Impact: Be results-driven, quantifiable, and compelling. Focus on achievements, not duties.
3. ATS Boost: Use industry-specific keywords naturally for Applicant Tracking Systems.
4. Craft My Hook: Write a powerful, 3-line professional summary that hooks a recruiter in under 10 seconds.
5. Upgrade Experience: Highlight impact, results, and transferable skills with action verbs and quantifiable outcomes.
6. Format Fix: Use a clean, modern format that works for humans and ATS. No graphics, no columns. Structured and effective.
7. Tailor for the Role: Match the job description language and highlight matching experience.
8. Standout Cover Letter: Personal, enthusiastic, under 200 words.`;

export async function generateResumeAndCoverLetter(resumeText, jobDescription, roleTitle = 'the target role') {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set. Add it to your environment or .env file.');
  }

  const prompt = `Based on the following resume and job description, generate TWO separate outputs.

RESUME (original):
---
${resumeText.slice(0, 12000)}
---

JOB DESCRIPTION:
---
${jobDescription.slice(0, 8000)}
---

TARGET ROLE/TITLE (if mentioned): ${roleTitle}

Instructions:
1. First output — IMPROVED RESUME: Apply all resume rules above. Output a complete, ready-to-use resume in plain text. Use clear section headers (e.g., "PROFESSIONAL SUMMARY", "EXPERIENCE", "EDUCATION", "SKILLS"). Use bullet points with "- " for list items. No graphics, no columns. Optimize for ATS and the specific job. Keep the same general structure but improve wording, add impact, and tailor to the job.

2. Second output — COVER LETTER: Write a compelling cover letter under 200 words. Personal and enthusiastic. Reference the company/role and key matches from the resume.

Format your response EXACTLY like this (so I can parse it):

---RESUME---
[full improved resume text here]
---END RESUME---

---COVER_LETTER---
[full cover letter text here]
---END COVER_LETTER---`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_GUIDANCE },
      { role: 'user', content: prompt }
    ],
    temperature: 0.6,
    max_tokens: 4096
  });

  const content = completion.choices[0]?.message?.content || '';
  const resumeMatch = content.match(/---RESUME---([\s\S]*?)---END RESUME---/);
  const coverMatch = content.match(/---COVER_LETTER---([\s\S]*?)---END COVER_LETTER---/);

  const improvedResume = resumeMatch ? resumeMatch[1].trim() : content;
  const coverLetter = coverMatch ? coverMatch[1].trim() : '';

  return { improvedResume, coverLetter };
}
