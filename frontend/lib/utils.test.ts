import { cn } from './utils';

describe('cn utility', () => {
  it('merges basic string classes', () => {
    expect(cn('class-a', 'class-b')).toBe('class-a class-b');
  });

  it('handles conditional classes', () => {
    expect(cn('class-a', { 'class-b': true, 'class-c': false })).toBe('class-a class-b');
  });

  it('merges arrays of classes', () => {
    expect(cn(['class-a', 'class-b'], 'class-c')).toBe('class-a class-b class-c');
  });

  it('resolves tailwind class conflicts', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('handles falsy values gracefully', () => {
    expect(cn('class-a', null, undefined, false, 0, '', 'class-b')).toBe('class-a class-b');
  });

  it('handles a mix of all input types and resolves conflicts', () => {
    expect(cn(
      'bg-red-500',
      ['text-white', 'p-2'],
      { 'bg-blue-500': true, 'text-black': false },
      null,
      'p-4'
    )).toBe('text-white bg-blue-500 p-4');
  });
});
