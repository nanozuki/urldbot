import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { instagram } from './doctors';

describe('instagram', () => {
  const cases = [
    {
      name: 'post with tracking parameters',
      url: 'https://www.instagram.com/p/BsOGulcndj-/?igsh=abc&utm_source=ig',
      expected: [
        {
          title: 'OGInstagram',
          href: 'https://oginstagram.com/p/BsOGulcndj-/',
        },
        { title: 'KKClip', href: 'https://kkclip.com/p/BsOGulcndj-/' },
      ],
    },
    {
      name: 'reel on the bare domain',
      url: 'https://instagram.com/reel/DX7lzTOJ1p6/',
      expected: [
        {
          title: 'OGInstagram',
          href: 'https://oginstagram.com/reel/DX7lzTOJ1p6/',
        },
        { title: 'KKClip', href: 'https://kkclip.com/reel/DX7lzTOJ1p6/' },
      ],
    },
    {
      name: 'post under a username, keeping the carousel index',
      url: 'https://www.instagram.com/someone/p/BsOGulcndj-/?img_index=2&igsh=abc',
      expected: [
        {
          title: 'OGInstagram',
          href: 'https://oginstagram.com/someone/p/BsOGulcndj-/?img_index=2',
        },
        {
          title: 'KKClip',
          href: 'https://kkclip.com/someone/p/BsOGulcndj-/?img_index=2',
        },
      ],
    },
    {
      name: 'profile',
      url: 'https://www.instagram.com/someone/?hl=en',
      expected: [
        { title: 'OGInstagram', href: 'https://oginstagram.com/someone/' },
      ],
    },
    {
      name: 'home page',
      url: 'https://www.instagram.com/?igsh=abc',
      expected: [{ title: 'Clean URL', href: 'https://www.instagram.com/' }],
    },
    {
      name: 'another site whose name contains instagram.com',
      url: 'https://notinstagram.com/p/BsOGulcndj-/',
      expected: [],
    },
  ];

  for (const { name, url, expected } of cases) {
    it(`handles ${name}`, async () => {
      assert.deepEqual(await instagram(new URL(url)), expected);
    });
  }
});
