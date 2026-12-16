import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bilibili, instagram } from './doctors';

describe('bilibili', () => {
  it('offers a clean URL and a VxBilibili URL', async () => {
    const replies = await bilibili(
      new URL(
        'https://www.bilibili.com/video/BV1xx411c7mD/?spm_id_from=333.1007&vd_source=abc',
      ),
    );
    assert.deepEqual(replies, [
      {
        title: 'Clean URL',
        href: 'https://www.bilibili.com/video/BV1xx411c7mD/',
      },
      {
        title: 'VxBilibili',
        href: 'https://vxbilibili.com/video/BV1xx411c7mD/',
      },
    ]);
  });
});

describe('instagram', () => {
  // Each reply keeps the expected path and swaps in its service's host.
  const hosts: Record<string, string> = {
    OGInstagram: 'oginstagram.com',
    KKClip: 'kkclip.com',
    'Clean URL': 'www.instagram.com',
  };
  const both = ['OGInstagram', 'KKClip'];

  // [case, input URL, expected path and query, expected replies]
  // prettier-ignore
  const cases: [string, string, string, string[]][] = [
    ['post',                    'https://www.instagram.com/p/BsOGulcndj-/?igsh=abc',             '/p/BsOGulcndj-/',             both],
    ['reel on the bare domain', 'https://instagram.com/reel/DX7lzTOJ1p6/',                       '/reel/DX7lzTOJ1p6/',          both],
    ['reels path',              'https://www.instagram.com/reels/DX7lzTOJ1p6/',                  '/reels/DX7lzTOJ1p6/',         both],
    ['story',                   'https://www.instagram.com/stories/someone/123/',                '/stories/someone/123/',       both],
    ['post under a username',   'https://www.instagram.com/someone/p/BsOGulcndj-/',              '/someone/p/BsOGulcndj-/',     both],
    ['carousel index',          'https://www.instagram.com/p/BsOGulcndj-/?img_index=2&igsh=abc', '/p/BsOGulcndj-/?img_index=2', both],
    ['profile',                 'https://www.instagram.com/someone/?hl=en',                      '/someone/',                   ['OGInstagram']],
    ['home page',               'https://www.instagram.com/?igsh=abc',                           '/',                           ['Clean URL']],
    ['lookalike domain',        'https://notinstagram.com/p/BsOGulcndj-/',                       '',                            []],
  ];

  for (const [name, url, path, titles] of cases) {
    it(`handles ${name}`, async () => {
      const expected = titles.map((title) => ({
        title,
        href: `https://${hosts[title]}${path}`,
      }));
      assert.deepEqual(await instagram(new URL(url)), expected);
    });
  }
});
