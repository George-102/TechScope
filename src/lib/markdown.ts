import MarkdownIt from 'markdown-it';

const markdown = new MarkdownIt({ html: false, linkify: true });

export function renderMarkdown(source: string): string {
  return markdown.render(source);
}

export function getMarkdownSummary(source: string, maxLength = 120): string {
  const tokens = markdown.parse(source, {});
  const paragraphIndex = tokens.findIndex((token) => token.type === 'paragraph_open');
  const inline = tokens.find(
    (token, index) => token.type === 'inline' && (paragraphIndex === -1 || index > paragraphIndex),
  );
  const text = (inline?.children ?? [])
    .map((token) => (token.type === 'softbreak' ? ' ' : token.content))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length <= maxLength) return text;
  const cutoff = text.slice(0, maxLength - 1);
  const wordBoundary = cutoff.lastIndexOf(' ');
  return `${(wordBoundary > 0 ? cutoff.slice(0, wordBoundary) : cutoff).trimEnd()}…`;
}
