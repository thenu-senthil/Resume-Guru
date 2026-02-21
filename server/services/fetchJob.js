import axios from 'axios';
import * as cheerio from 'cheerio';

export async function fetchJobDescriptionFromUrl(url) {
  if (!url || !url.startsWith('http')) {
    throw new Error('Invalid job URL');
  }
  const { data } = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ResumeGuru/1.0)' },
    timeout: 10000
  });
  const $ = cheerio.load(data);
  $('script, style, nav, footer, header').remove();
  const text = $('body').text().replace(/\s+/g, ' ').trim();
  return text.slice(0, 15000);
}
