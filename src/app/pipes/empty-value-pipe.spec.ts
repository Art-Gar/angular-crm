import { EmptyValuePipe } from './empty-value-pipe';

describe('EmptyValuePipe', () => {
  const pipe = new EmptyValuePipe();

  it('returns fallback for null, undefined, and blank strings', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
    expect(pipe.transform('   ')).toBe('—');
    expect(pipe.transform('', '-')).toBe('-');
  });

  it('returns original value when non-empty', () => {
    expect(pipe.transform('LT123456')).toBe('LT123456');
  });
});
