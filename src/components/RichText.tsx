import React from 'react';

/** `**kalın**` işaretlerini <strong> yapar; kaynak sorularında şıklarda da geçer. */
export const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
      i % 2 === 1 ? <strong key={i}>{part}</strong> : part
    )}
  </>
);

type Block = { kind: 'text'; text: string } | { kind: 'table'; rows: string[][] };

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let buffer: string[] = [];
  let table: string[][] = [];

  const flushText = () => {
    const joined = buffer.join('\n').trim();
    if (joined) blocks.push({ kind: 'text', text: joined });
    buffer = [];
  };
  const flushTable = () => {
    if (table.length > 0) blocks.push({ kind: 'table', rows: table });
    table = [];
  };

  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('|')) {
      flushText();
      // |---|---| ayırıcı satırı tabloya girmez
      if (/^\|[\s:|-]+\|?$/.test(trimmed)) continue;
      table.push(trimmed.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
    } else {
      flushTable();
      if (trimmed === '') flushText();
      else buffer.push(line);
    }
  }
  flushText();
  flushTable();
  return blocks;
}

/** Soru metni: paragraflar, kalın yazı ve basit tablolar. */
export const RichText: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {parseBlocks(text).map((block, i) =>
      block.kind === 'text' ? (
        <div key={i} style={{ whiteSpace: 'pre-line' }}>
          <Inline text={block.text} />
        </div>
      ) : (
        <div key={i} style={{ overflowX: 'auto' }}>
          <table className="rich-table">
            <thead>
              <tr>
                {block.rows[0].map((cell, c) => (
                  <th key={c}>
                    <Inline text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.slice(1).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    )}
  </div>
);
