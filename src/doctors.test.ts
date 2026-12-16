import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { doctors } from './doctors';

async function diagnose(href: string) {
  const replies = await Promise.all(doctors.map((d) => d(new URL(href))));
  return replies.flat();
}

describe('bilibili doctor', () => {
  it('offers a clean URL and a VxBilibili URL', async () => {
    const replies = await diagnose(
      'https://www.bilibili.com/video/BV1xx411c7mD/?spm_id_from=333.1007&vd_source=abc',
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
