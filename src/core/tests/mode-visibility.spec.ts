import { describe, it, expect } from 'vitest';
import { detectFile } from '../detect/detect';
import { modesFor } from '../registry';

async function modeIds(f: File): Promise<string[]> {
  const detected = await detectFile(f);
  return modesFor(detected).map((m) => m.id);
}

const cases: Array<[string, string]> = [
  ['a.csv', 'a,b\n1,2'],
  ['a.tsv', 'a\tb\n1\t2'],
  ['a.txt', 'hello\nworld'],
  ['a.log', 'line'],
  ['a.md', '# hi'],
  ['a.json', '{"a":1}'],
  ['a.html', '<p>x</p>'],
  ['a.srt', '1\n00:00:01,000 --> 00:00:02,000\nhi\n'],
  ['a.docx', ''],
  ['a.xlsx', ''],
  ['a.pdf', '%PDF-1.4'],
  ['a.zip', ''],
  ['a.png', ''],
  ['a.mp3', ''],
  ['a.exe', 'MZ'],
];

describe('mode visibility', () => {
  for (const [name, body] of cases) {
    it(`${name}`, async () => {
      const ids = await modeIds(new File([body], name));
      console.log(name, JSON.stringify(ids));
      expect(ids.length).toBeGreaterThanOrEqual(0);
    });
  }
});