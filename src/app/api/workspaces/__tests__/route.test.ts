import { describe, expect, it } from 'vitest';
import { normalizeProjectContext } from '@/lib/domain/project-context';

describe('normalizeProjectContext', () => {
  it('normalizes project metadata for an attached workspace', () => {
    const result = normalizeProjectContext({
      label: 'marketing-site',
      rootPath: '/Users/paul/code/marketing-site',
    });

    expect(result.label).toBe('marketing-site');
    expect(result.rootPath).toBe('/Users/paul/code/marketing-site');
    expect(result.isAttached).toBe(true);
  });

  it('trims whitespace from label and rootPath', () => {
    const result = normalizeProjectContext({
      label: '  my-project  ',
      rootPath: '  /tmp/proj  ',
    });

    expect(result.label).toBe('my-project');
    expect(result.rootPath).toBe('/tmp/proj');
    expect(result.isAttached).toBe(true);
  });
});
