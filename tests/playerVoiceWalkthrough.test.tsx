import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WalkthroughView } from '../src/components/views/WalkthroughView';
import { WALKTHROUGH_STEPS } from '../src/data/walkthrough';
import type { GuidePlatform } from '../src/types/guide';

function renderStop(order: number, platform: GuidePlatform = 'pixel-remaster') {
  const id = WALKTHROUGH_STEPS[order - 1].id;
  const noop = () => {};
  const page = renderToStaticMarkup(
    <WalkthroughView
      checked={{}}
      playstyle="story"
      focusMode
      spoilerSafe
      platform={platform}
      keepAwake={false}
      wakeLock={{ supported: false, status: 'unsupported', error: null }}
      focusedStepId={id}
      onToggleKeepAwake={noop}
      onChangeFocusedStepId={noop}
      onChangePlatform={noop}
      onToggleChecked={noop}
      onToggleFocusMode={noop}
      onNavigate={noop}
    />,
  );
  return page
    .slice(page.indexOf(`<article id="step-${id}"`), page.lastIndexOf('</article>'))
    .replace(/<[^>]+>/g, ' ');
}

describe('walkthrough mechanic timing', () => {
  it('teaches battle gauges and rows without revealing future jobs or edition quests in Baron', () => {
    const opening = renderStop(1);
    expect(opening).toContain('Active Time Battle (ATB)');
    expect(opening).toContain('Front and back rows');
    expect(opening).not.toMatch(/\b(?:Namingway|Augments?|Cover|Paladin|Summons?|Sealed Cavern)\b/i);
  });

  it.each([
    [3, 'choose Summon in battle'],
    [9, 'Twin magic (Twincast)'],
    [10, 'Use Cover to take physical hits'],
    [16, 'Exploring the Underworld'],
    [21, 'Use the front controls to fly'],
    [22, 'Use the Lunar Whale’s center crystal to leave for the Moon'],
  ] as const)('introduces the mechanic in Stop %i, not the preceding stop', (order, text) => {
    expect(renderStop(order - 1)).not.toContain(text);
    expect(renderStop(order)).toContain(text);
  });

  it('shows Namingway only in the 3D route and waits for Kaipo to teach Augments', () => {
    const remakeOpening = renderStop(1, '3d-remake');
    expect(remakeOpening).toContain('3D Remake Only');
    expect(remakeOpening).toContain('Namingway (1 of 13)');
    expect(remakeOpening).not.toMatch(/\bAugments?\b/);
    expect(renderStop(3, '3d-remake')).toContain('An Augment is an item that teaches one character');
    expect(renderStop(3)).not.toMatch(/\b(?:Auto-Potion|Livingway)\b/);
    expect(renderStop(1, 'psp-complete')).not.toContain('Namingway');
  });

  it('keeps late-game mechanics and bosses out of earlier walkthrough cards', () => {
    expect(renderStop(11)).not.toMatch(/\bOdin\b/i);
    expect(renderStop(14)).not.toMatch(/\bSirens?\b/i);
    expect(renderStop(20)).not.toMatch(/\b(?:Bahamut|Colossus|Odin)\b/i);
  });
});
