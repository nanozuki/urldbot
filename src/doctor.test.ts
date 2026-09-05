import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getUrlFromMessage } from './doctor';

describe('getUrlFromMessage', () => {
  const messagesWithUrls = [
    {
      name: 'bare domain in a sentence',
      message: 'Please clean example.com for me',
      expected: 'https://example.com/',
    },
    {
      name: 'HTTPS URL surrounded by text',
      message: 'Take a look at https://example.com/news today',
      expected: 'https://example.com/news',
    },
    {
      name: 'HTTP URL',
      message: 'This old link is http://example.com/archive',
      expected: 'http://example.com/archive',
    },
    {
      name: 'subdomains and a multi-label TLD',
      message: 'Open https://docs.example.co.uk/guide now',
      expected: 'https://docs.example.co.uk/guide',
    },
    {
      name: 'hyphens and digits in domain labels',
      message: 'Try service-2.example-site.com/status',
      expected: 'https://service-2.example-site.com/status',
    },
    {
      name: 'punycode domain',
      message: 'Visit xn--e1afmkfd.xn--p1ai today',
      expected: 'https://xn--e1afmkfd.xn--p1ai/',
    },
    {
      name: 'URL at the beginning of a message',
      message: 'example.com is the website',
      expected: 'https://example.com/',
    },
    {
      name: 'URL at the end of a message',
      message: 'The website is example.com',
      expected: 'https://example.com/',
    },
    {
      name: 'URL between Telegram-friendly emoji',
      message: '🔗 https://example.com/deals 🎉',
      expected: 'https://example.com/deals',
    },
    {
      name: 'URL on a separate line',
      message: 'Here is the link:\nhttps://example.com/docs\nEnjoy!',
      expected: 'https://example.com/docs',
    },
    {
      name: 'URL in Markdown link syntax',
      message: 'Read the [documentation](https://example.com/guide).',
      expected: 'https://example.com/guide',
    },
    {
      name: 'URL in angle brackets',
      message: 'Open <https://example.com/guide> please',
      expected: 'https://example.com/guide',
    },
    {
      name: 'sentence-ending period',
      message: 'Visit https://example.com/about.',
      expected: 'https://example.com/about',
    },
    {
      name: 'sentence-ending comma',
      message: 'Visit example.com/help, then let me know.',
      expected: 'https://example.com/help',
    },
    {
      name: 'parentheses surrounding a URL',
      message: 'Use this mirror (https://example.com/files).',
      expected: 'https://example.com/files',
    },
    {
      name: 'path with a trailing slash',
      message: 'Open https://example.com/docs/ please',
      expected: 'https://example.com/docs/',
    },
    {
      name: 'query parameters',
      message: 'Search https://example.com/search?q=telegram&lang=en now',
      expected: 'https://example.com/search?q=telegram&lang=en',
    },
    {
      name: 'query without an explicit path',
      message: 'Search example.com?q=telegram in the bot',
      expected: 'https://example.com/?q=telegram',
    },
    {
      name: 'query followed by sentence punctuation',
      message: 'Search https://example.com/search?q=telegram&lang=en.',
      expected: 'https://example.com/search?q=telegram&lang=en',
    },
    {
      name: 'fragment',
      message: 'See example.com/guide#getting-started for details',
      expected: 'https://example.com/guide#getting-started',
    },
    {
      name: 'port number',
      message: 'Debug at https://dev.example.com:8443/status please',
      expected: 'https://dev.example.com:8443/status',
    },
    {
      name: 'uppercase protocol and hostname',
      message: 'Open HTTPS://EXAMPLE.COM/guide now',
      expected: 'https://example.com/guide',
    },
    {
      name: 'first URL when a message contains several',
      message: 'Compare first.example.com/a with second.example.com/b',
      expected: 'https://first.example.com/a',
    },
  ];

  for (const { name, message, expected } of messagesWithUrls) {
    it(`extracts ${name}`, () => {
      assert.equal(getUrlFromMessage(message)?.href, expected);
    });
  }

  const messagesWithoutUrls = [
    ['empty message', ''],
    ['ordinary text', 'There is no link in this message.'],
    ['decimal number', 'The current version is 3.2'],
    ['semantic version', 'Please install version 1.2.3 today'],
    ['numeric sequence', 'Values: 10.20 and 30.40.50'],
    ['email address', 'Contact support@example.com for help'],
    ['localhost URL', 'The server is at http://localhost:3000'],
    ['IPv4 URL', 'The server is at https://192.168.1.1/status'],
    ['domain label starting with a hyphen', 'Do not use -bad.example.com'],
    ['domain label ending with a hyphen', 'Do not use bad-.example.com'],
    ['underscore next to a domain', 'This identifier is prefix_example.com'],
  ];

  for (const [name, message] of messagesWithoutUrls) {
    it(`rejects ${name}`, () => {
      assert.equal(getUrlFromMessage(message), null);
    });
  }
});
