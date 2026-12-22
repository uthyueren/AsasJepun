// Markdown used by blog posts, shared by the browser and the server
export function renderMarkdown(content = '') {
  const escapeHtml = (text) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return text.replace(/[&<>"']/g, c => map[c]);
  };

  const renderInline = (text) => {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  };

  return content.split('\n\n').map(block => {
    const trimmed = block.trim();

    if (!trimmed) return '';

    if (trimmed.startsWith('# ')) return `<h1>${renderInline(trimmed.slice(2))}</h1>`;
    if (trimmed.startsWith('## ')) return `<h2>${renderInline(trimmed.slice(3))}</h2>`;
    if (trimmed.startsWith('### ')) return `<h3>${renderInline(trimmed.slice(4))}</h3>`;
    if (trimmed.startsWith('| ')) return trimmed; // Table - keep as raw HTML
    if (trimmed.startsWith('> ')) return `<blockquote><p>${renderInline(trimmed.slice(2))}</p></blockquote>`;
    if (trimmed.startsWith('---') || trimmed === '---') return '<hr>';
    if (/^[-*] /.test(trimmed)) {
      const items = trimmed.split('\n').filter(l => /^[-*] /.test(l.trim()));
      return `<ul>${items.map(item => `<li>${renderInline(item.replace(/^[-*] /, ''))}</li>`).join('')}</ul>`;
    }
    if (/^\d+\. /.test(trimmed)) {
      const items = trimmed.split('\n').filter(l => /^\d+\. /.test(l.trim()));
      return `<ol>${items.map(item => `<li>${renderInline(item.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    }

    return `<p>${renderInline(trimmed)}</p>`;
  }).join('');
}
