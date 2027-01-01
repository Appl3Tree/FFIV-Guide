import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LegacyBonusView } from '../src/components/views/LegacyBonusView';

const PROTECTED_SPOILER_REGEX =
  /\b(Zeromus|Zemus|FuSoYa|Giant of Bab[ei]l|Lunar Subterrane|Dark Bahamut|Paladins?|Cecil['’]?s brother)\b/i;

describe('LegacyBonusView SSR safety, affinity formatting, and HTML validity', () => {
  it('renders spoiler-safe markup with zero blank Weak/Absorb labels and zero buttons nested inside labels', () => {
    for (const platform of ['psp-complete', '3d-remake'] as const) {
      const html = renderToStaticMarkup(
        <LegacyBonusView spoilerSafe platform={platform} sessionUid={null} />,
      );

      // Zero protected spoiler strings in rendered visible text or aria-label/title attributes
      const visibleText = html.replace(/<[^>]+>/g, ' ');
      expect(visibleText).not.toMatch(PROTECTED_SPOILER_REGEX);
      const ariaLabels = [...html.matchAll(/(?:aria-label|title)="([^"]*)"/g)]
        .map((m) => m[1])
        .join(' ');
      expect(ariaLabels).not.toMatch(PROTECTED_SPOILER_REGEX);

      // Zero blank Weak:/Absorb: labels
      expect(html).not.toMatch(/Weak:\s*(?:·|<|$)/);
      expect(html).not.toMatch(/Absorb:\s*(?:·|<|$)/);
      expect(html).not.toMatch(/Absorbs:\s*(?:·|<|$)/);

      // Zero interactive <button> controls nested inside <label> elements
      expect(html).not.toMatch(/<label\b[^>]*>(?:(?!<\/label>)[\s\S])*?<button\b/i);
    }
  });
});
