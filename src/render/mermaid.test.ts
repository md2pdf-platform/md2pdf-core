import { describe, expect, it } from 'vitest';
import { diagramId, mermaidErrorMessage, renderMermaidSvg } from './mermaid';

describe('diagramId', () => {
  it('is deterministic for identical input', () => {
    expect(diagramId('flowchart LR\n  a --> b')).toBe(
      diagramId('flowchart LR\n  a --> b'),
    );
  });

  it('differs for different input', () => {
    expect(diagramId('a')).not.toBe(diagramId('b'));
  });

  it('uses the md2pdf-mermaid prefix', () => {
    expect(diagramId('x')).toMatch(/^md2pdf-mermaid-[a-z0-9]+$/);
  });
});

describe('mermaidErrorMessage', () => {
  it('prefers shortMessage on MermaidError-shaped errors', () => {
    const err = new Error('line1\nline2\ncode frame');
    (err as { shortMessage?: string }).shortMessage = 'short summary';
    expect(mermaidErrorMessage(err)).toBe('short summary');
  });

  it('falls back to message for plain errors', () => {
    expect(mermaidErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('stringifies non-error values', () => {
    expect(mermaidErrorMessage('oops')).toBe('oops');
  });
});

describe('renderMermaidSvg', () => {
  it('renders a valid diagram to svg markup', async () => {
    const result = await renderMermaidSvg('flowchart LR\n  a --> b');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.svg).toContain('<svg');
    }
  }, 60000);

  it('is byte-identical across repeated renders', async () => {
    const code = 'flowchart LR\n  a --> b\n  b --> c';
    const first = await renderMermaidSvg(code);
    const second = await renderMermaidSvg(code);
    expect(first.ok && second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(first.svg).toBe(second.svg);
    }
  }, 60000);

  it('returns an error result instead of throwing on bad input', async () => {
    const result = await renderMermaidSvg('this is ::: not a diagram');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.length).toBeGreaterThan(0);
    }
  }, 60000);

  it('renders identical svg for LF and CRLF source', async () => {
    const lf = 'flowchart LR\n  a --> b\n  b --> c';
    const crlf = lf.replace(/\n/g, '\r\n');
    const [a, b] = await Promise.all([
      renderMermaidSvg(lf),
      renderMermaidSvg(crlf),
    ]);
    expect(a.ok && b.ok).toBe(true);
    if (a.ok && b.ok) expect(b.svg).toBe(a.svg);
  }, 60000);

  it('renders gantt identically regardless of the ambient timezone', async () => {
    const code = 'gantt\n  title T\n  section S\n  Task :a, 2024-01-01, 30d';
    const before = process.env.TZ;
    try {
      const svgs: string[] = [];
      for (const tz of ['Europe/Moscow', 'America/New_York', 'UTC']) {
        process.env.TZ = tz;
        const result = await renderMermaidSvg(code);
        expect(result.ok).toBe(true);
        if (result.ok) svgs.push(result.svg);
      }
      expect(svgs[1]).toBe(svgs[0]);
      expect(svgs[2]).toBe(svgs[0]);
    } finally {
      if (before === undefined) delete process.env.TZ;
      else process.env.TZ = before;
    }
  }, 60000);
});
