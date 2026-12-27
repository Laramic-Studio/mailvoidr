import { describe, expect, it } from 'vitest';
import { addScreenshots } from './screenshots';

const image = (name: string, bytes = 10, type = 'image/png') => new File([new Uint8Array(bytes)], name, { type });

describe('addScreenshots', () => {
  it('keeps what was already picked', () => {
    const first = image('a.png');
    const second = image('b.png');
    expect(addScreenshots([first], [second])).toEqual({ images: [first, second] });
  });

  it('leaves out other files, large images and any past the third', () => {
    expect(addScreenshots([], [image('a.pdf', 10, 'application/pdf')])).toMatchObject({ images: [], problem: expect.stringContaining('JPEG') });
    expect(addScreenshots([], [image('a.png', 5 * 1024 * 1024 + 1)])).toMatchObject({ images: [], problem: expect.stringContaining('5 MB') });

    const four = ['a', 'b', 'c', 'd'].map((name) => image(name));
    const result = addScreenshots([], four);
    expect(result.images).toHaveLength(3);
    expect(result.problem).toContain('up to 3');
  });
});
