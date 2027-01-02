import { describe, expect, it } from 'vitest';
import { chromeIntent, detectDevice } from '@/lib/install';

const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const AND = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';

describe('install guide device detection', () => {
  it.each([
    ['iPhone Safari', `${IOS} Version/26.0 Mobile/15E148 Safari/604.1`, 5, 'ios', 'safari'],
    ['iPhone Chrome', `${IOS} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`, 5, 'ios', 'chrome'],
    ['iPhone Firefox', `${IOS} FxiOS/140.0 Mobile/15E148 Safari/605.1.15`, 5, 'ios', 'other'],
    ['iPhone in-app view', `${IOS} Mobile/15E148`, 5, 'ios', 'in-app'],
    ['iPhone Instagram', `${IOS} Mobile/15E148 Instagram 350.0 Safari/604.1`, 5, 'ios', 'in-app'],
    ['iPad as a Mac', MAC, 5, 'ios', 'safari'],
    ['Mac', MAC, 0, 'desktop', 'other'],
    ['Android Chrome', `${AND} Chrome/140.0.0.0 Mobile Safari/537.36`, 5, 'android', 'chrome'],
    ['Android Samsung', `${AND} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`, 5, 'android', 'samsung'],
    ['Android WebView', 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/X; wv) AppleWebKit/537.36 Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36', 5, 'android', 'in-app'],
    ['Android WhatsApp', `${AND} Chrome/140.0.0.0 Mobile Safari/537.36 WhatsApp/2.25`, 5, 'android', 'in-app'],
  ])('%s', (_, ua, touch, platform, browser) => {
    expect(detectDevice(ua, touch)).toEqual({ platform, browser });
  });

  it('keeps the address when handing over to Chrome', () => {
    const link = chromeIntent('https://example.org/obgynvault/topics/vbac?x=1');
    expect(link).toMatch(/^intent:\/\/example\.org\/obgynvault\/topics\/vbac\?x=1#Intent;scheme=https;package=com\.android\.chrome;/);
    expect(link).toContain(encodeURIComponent('https://example.org/obgynvault/topics/vbac?x=1'));
  });
});
