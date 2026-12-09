import { describe, expect, it } from 'bun:test';
import { imageFileUrl } from './images';

describe('imageFileUrl', () => {
  it('builds an absolute backend url', () => {
    expect(imageFileUrl('img_1')).toBe('http://localhost:8000/api/file-upload/img_1');
  });
});
