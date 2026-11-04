import { formatDataForClipboard } from './formatDataForClipboard';

describe('formatDataForClipboard', () => {
  describe('formatProductArchitecture', () => {
    it('returns empty string if data is null or undefined', () => {
      expect(formatDataForClipboard('architect', null)).toBe('');
      expect(formatDataForClipboard('architect', undefined)).toBe('');
    });

    it('formats basic structure without optional fields', () => {
      const data = {};
      const expected = [
        '# Product Architecture Report',
        '',
      ].join('\n').trim();

      expect(formatDataForClipboard('architect', data)).toBe(expected);
    });

    it('formats mvp_scope correctly', () => {
      const data = {
        mvp_scope: 'This is the MVP scope.'
      };
      const expected = [
        '# Product Architecture Report',
        '',
        '## MVP Scope',
        '',
        'This is the MVP scope.',
        ''
      ].join('\n').trim();

      expect(formatDataForClipboard('architect', data)).toBe(expected);
    });

    it('formats tech_stack array correctly', () => {
      const data = {
        tech_stack: ['React', 'Node.js', 'Supabase']
      };
      const expected = [
        '# Product Architecture Report',
        '',
        '## Tech Stack',
        '',
        'React, Node.js, Supabase',
        ''
      ].join('\n').trim();

      expect(formatDataForClipboard('architect', data)).toBe(expected);
    });

    it('ignores non-array tech_stack', () => {
      const data = {
        tech_stack: 'React, Node.js, Supabase'
      };
      const expected = [
        '# Product Architecture Report',
        '',
      ].join('\n').trim();

      expect(formatDataForClipboard('architect', data)).toBe(expected);
    });

    describe('roadmap', () => {
      it('formats roadmap phases with key tasks', () => {
        const data = {
          roadmap: [
            {
              phase_name: 'Design',
              key_tasks: ['Wireframes', 'Mockups']
            },
            {
              phase_name: 'Development',
              key_tasks: ['Setup', 'Coding']
            }
          ]
        };
        const expected = [
          '# Product Architecture Report',
          '',
          '## Development Roadmap',
          '',
          '### Phase 1: Design',
          '',
          '1. Wireframes',
          '2. Mockups',
          '',
          '### Phase 2: Development',
          '',
          '1. Setup',
          '2. Coding',
          ''
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });

      it('prevents duplicating "Phase N" prefix if already present in phase_name', () => {
        const data = {
          roadmap: [
            {
              phase_name: 'Phase 1: Design',
            },
            {
              phase_name: 'PHASE 2: Development',
            }
          ]
        };
        const expected = [
          '# Product Architecture Report',
          '',
          '## Development Roadmap',
          '',
          '### Phase 1: Design',
          '',
          '',
          '### PHASE 2: Development',
          '',
          ''
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });

      it('appends duration if provided and not already in phase_name', () => {
        const data = {
          roadmap: [
            {
              phase_name: 'Design',
              duration: '2 weeks'
            },
            {
              phase_name: 'Development (1 month)',
              duration: '1 month'
            }
          ]
        };
        const expected = [
          '# Product Architecture Report',
          '',
          '## Development Roadmap',
          '',
          '### Phase 1: Design (2 weeks)',
          '',
          '',
          '### Phase 2: Development (1 month)',
          '',
          ''
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });

      it('combines Phase N prefix prevention and duration append', () => {
        const data = {
          roadmap: [
            {
              phase_name: 'Phase 1: Foundation',
              duration: '3 weeks',
              key_tasks: ['Setup DB']
            }
          ]
        };
        const expected = [
          '# Product Architecture Report',
          '',
          '## Development Roadmap',
          '',
          '### Phase 1: Foundation (3 weeks)',
          '',
          '1. Setup DB',
          ''
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });

      it('ignores non-array roadmap', () => {
        const data = {
          roadmap: 'Phase 1, Phase 2'
        };
        const expected = [
          '# Product Architecture Report',
          '',
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });

      it('handles roadmap phases with no key_tasks gracefully', () => {
        const data = {
          roadmap: [
            {
              phase_name: 'Planning'
            }
          ]
        };
        const expected = [
          '# Product Architecture Report',
          '',
          '## Development Roadmap',
          '',
          '### Phase 1: Planning',
          '',
          ''
        ].join('\n').trim();

        expect(formatDataForClipboard('architect', data)).toBe(expected);
      });
    });

    it('formats a complete product architecture response correctly', () => {
      const data = {
        mvp_scope: 'Core features only.',
        tech_stack: ['A', 'B'],
        roadmap: [
          { phase_name: 'Setup', duration: '1w', key_tasks: ['T1', 'T2'] }
        ]
      };
      const expected = [
        '# Product Architecture Report',
        '',
        '## MVP Scope',
        '',
        'Core features only.',
        '',
        '## Tech Stack',
        '',
        'A, B',
        '',
        '## Development Roadmap',
        '',
        '### Phase 1: Setup (1w)',
        '',
        '1. T1',
        '2. T2',
        ''
      ].join('\n').trim();

      expect(formatDataForClipboard('architect', data)).toBe(expected);
    });
  });
});
