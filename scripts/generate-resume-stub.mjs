// Generates a minimal valid single-page PDF resume stub in public/
import fs from 'node:fs';
import path from 'node:path';

const lines = [
  'Bala Prasanna Mohan',
  'Full Stack Web Developer | React, Vite, Node.js, PostgreSQL',
  'Email: hello@balaprasanna.dev | Location: Chennai, India',
  '----------------------------------------------------------------',
  'SUMMARY',
  'Full Stack Web Developer focused on accessible, responsive web apps,',
  'REST API design, relational databases, and testable React codebases.',
  '',
  'CORE SKILLS',
  'Frontend: React, JavaScript (ES6+), Vite, HTML5, CSS3, GSAP',
  'Backend: Node.js, Express, REST APIs, PostgreSQL, MongoDB',
  'Quality: Git, Testing Library, Vitest, Web Accessibility (WCAG)',
  '',
  'NOTE: Replace public/Bala-Prasanna-Mohan-Resume.pdf with your final CV.',
];

function escapePdfText(str) {
  return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

const contentCommands = ['BT', '/F1 12 Tf', '56 760 Td', '18 TL'];
lines.forEach((line, idx) => {
  if (idx === 0) {
    contentCommands.push('/F1 20 Tf', `(${escapePdfText(line)}) Tj`, '/F1 11 Tf', 'T*');
  } else {
    contentCommands.push(`(${escapePdfText(line)}) Tj`, 'T*');
  }
});
contentCommands.push('ET');
const stream = contentCommands.join('\n');

const objects = [
  '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
  '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
  '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
  `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`,
  '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
];

let pdf = '%PDF-1.4\n';
const offsets = [0];
for (const obj of objects) {
  offsets.push(Buffer.byteLength(pdf, 'utf8'));
  pdf += `${obj}\n`;
}
const xrefStart = Buffer.byteLength(pdf, 'utf8');
pdf += `xref\n0 ${objects.length + 1}\n`;
pdf += '0000000000 65535 f \n';
for (let i = 1; i < offsets.length; i += 1) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
}
pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

const outPath = path.resolve('public', 'Bala-Prasanna-Mohan-Resume.pdf');
const forceOverwrite = process.argv.includes('--force');

if (fs.existsSync(outPath) && !forceOverwrite) {
  console.log(
    `Skipped: ${outPath} already exists. Pass --force only if you intentionally want to overwrite it with a placeholder stub.`
  );
  process.exit(0);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, pdf, 'utf8');
console.log(`Wrote ${outPath} (${Buffer.byteLength(pdf, 'utf8')} bytes)`);
