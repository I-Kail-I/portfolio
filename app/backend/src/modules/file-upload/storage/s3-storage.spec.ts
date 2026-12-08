import { describe, expect, it } from 'bun:test';
import { imageObjectKey, toObjectKey } from './s3-storage';

describe('s3-storage', () => {
  describe('toObjectKey', () => {
    it('normalizes backslashes and leading slashes', () => {
      expect(toObjectKey('\\uploads\\images\\photo.jpg')).toBe('uploads/images/photo.jpg');
    });

    it('strips a leading dot-slash and collapses repeated slashes', () => {
      expect(toObjectKey('./uploads//images///photo.jpg')).toBe('uploads/images/photo.jpg');
    });
  });

  describe('imageObjectKey', () => {
    it('prefixes filenames with the upload directory', () => {
      expect(imageObjectKey('photo.jpg')).toBe('uploads/images/photo.jpg');
    });
  });
});
