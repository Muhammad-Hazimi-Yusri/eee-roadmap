import { describe, it, expect } from 'vitest';
import { commonsImages, cleanAuthor } from '../image-credits.mjs';

describe('commonsImages', () => {
  it('reads both link styles, thumbnails, brackets and apostrophes', () => {
    const text = `![a](https://commons.wikimedia.org/wiki/Special:FilePath/BESS_(battery_energy_storage_system).svg)
      ![b](https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Delta-Wye_Transformer.png/300px-Delta-Wye_Transformer.png)
      ![c](https://commons.wikimedia.org/wiki/Special:FilePath/Ohm%27s_law.svg?width=400)
      ![d](https://docs.nrel.gov/docs/fy21osti/73476.pdf)`;
    expect([...commonsImages(text)]).toEqual(['BESS (battery energy storage system).svg', 'Delta-Wye Transformer.png', "Ohm's law.svg"]);
  });
});

describe('cleanAuthor', () => {
  it('keeps the name and drops upload boilerplate', () => {
    expect(cleanAuthor('<a href="x">User:Wdwd</a>')).toBe('Wdwd');
    expect(cleanAuthor('No machine-readable author provided. CyrilB~commonswiki assumed (based on copyright claims).')).toBe('CyrilB~commonswiki');
  });

  it('returns nothing when the page only says "me", so the uploader is credited', () => {
    expect(cleanAuthor('me')).toBe('');
    expect(cleanAuthor(undefined)).toBe('');
  });
});
