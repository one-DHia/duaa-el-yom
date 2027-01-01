/**
 * PDF / Printable Booklet Generator Service for Supplications
 */

function escapeHtml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generatePrintableBooklet(duaas = [], title = 'Recueil d\'Invocations • DUAA Islamic App', lang = 'fr') {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return false;
  printWindow.opener = null;
  const safeTitle = escapeHtml(title);

  const html = `
    <!DOCTYPE html>
    <html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">
    <head>
      <meta charset="UTF-8">
      <title>${safeTitle}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;600;700&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
          margin: 0;
          padding: 2rem;
          color: #111;
          background: #fff;
          line-height: 1.6;
        }

        .header {
          text-align: center;
          border-bottom: 2px solid #111;
          padding-bottom: 1.5rem;
          margin-bottom: 2rem;
        }

        .header h1 {
          font-size: 1.8rem;
          margin: 0;
          font-weight: 800;
          letter-spacing: -0.02em;
        }

        .header p {
          color: #555;
          font-size: 0.9rem;
          margin: 0.4rem 0 0 0;
        }

        .duaa-item {
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          page-break-inside: avoid;
        }

        .duaa-category {
          display: inline-block;
          background: #f0f0f0;
          padding: 0.25rem 0.6rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .arabic-text {
          font-family: 'Amiri', serif;
          font-size: 1.8rem;
          direction: rtl;
          text-align: right;
          line-height: 2.2;
          margin-bottom: 1rem;
          color: #000;
        }

        .transliteration {
          font-style: italic;
          color: #444;
          font-size: 0.95rem;
          margin-bottom: 0.5rem;
        }

        .translation {
          font-weight: 500;
          color: #111;
          font-size: 1rem;
          margin-bottom: 0.75rem;
        }

        .benefit {
          font-size: 0.85rem;
          color: #666;
          border-top: 1px dashed #eee;
          padding-top: 0.5rem;
        }

        .footer {
          margin-top: 3rem;
          text-align: center;
          font-size: 0.8rem;
          color: #888;
          border-top: 1px solid #eee;
          padding-top: 1rem;
        }

        @media print {
          body { padding: 0; }
          .duaa-item { border: 1px solid #ccc; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${safeTitle}</h1>
        <p>${lang==='ar'?'دعاء اليوم':'DUAA Islamic App • Invocations Quotidiennes & Remèdes du Cœur'}</p>
      </div>

      ${duaas.map((d) => `
        <div class="duaa-item">
          <div class="duaa-category">${escapeHtml(lang==='ar'?d.categoryAr:d.category || d.categoryEn || 'Invocation')}</div>
          <div class="arabic-text">${escapeHtml(d.arabic)}</div>
          ${lang==='ar'?'':`<div class="transliteration">${escapeHtml(d.transliteration)}</div>
          <div class="translation">"${escapeHtml(lang === 'en' && d.english ? d.english : d.french)}"</div>
          ${(d.benefit || d.benefitEn) ? `<div class="benefit">💡 <strong>${lang === 'en' ? 'Benefit' : 'Bienfait'} :</strong> ${escapeHtml(lang === 'en' && d.benefitEn ? d.benefitEn : d.benefit)}</div>` : ''}`}
        </div>
      `).join('')}

      <div class="footer">
        ${lang==='ar'?'دعاء اليوم':'Document généré par DUAA Islamic App'} • duaa-app.vercel.app
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  return true;
}
