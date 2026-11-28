import {
  IMPLANT_CATEGORIES,
  IMPLANT_CATEGORY_LABELS,
  IMPLANT_CATEGORY_SECTION_TITLES,
} from './implant.labels';

describe('implant labels', () => {
  it('lists all four categories', () => {
    expect([...IMPLANT_CATEGORIES].sort()).toEqual(['body', 'chip', 'head', 'legs']);
  });

  it('has a non-empty label for every category', () => {
    for (const c of IMPLANT_CATEGORIES) {
      expect(IMPLANT_CATEGORY_LABELS[c].length).toBeGreaterThan(0);
    }
  });

  it('has a non-empty section title for every category', () => {
    for (const c of IMPLANT_CATEGORIES) {
      expect(IMPLANT_CATEGORY_SECTION_TITLES[c].length).toBeGreaterThan(0);
    }
  });
});
