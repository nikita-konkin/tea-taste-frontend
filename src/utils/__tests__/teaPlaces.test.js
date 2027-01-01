import { teaPlaces } from '../teaPlaces.js';
import { teaTypeSlugs } from '../teaTypes.js';
import { LOCALES } from '../../i18n/index.js';
import messages from '../../i18n/messages.js';

test('No two teas share an address', () => {
    expect(new Set(teaPlaces.map((tea) => tea.id)).size).toBe(teaPlaces.length);
});

test('No tea has a type the site does not know', () => {
    const slugs = teaTypeSlugs.map((type) => type.slug);
    expect(teaPlaces.filter((tea) => !slugs.includes(tea.type))).toEqual([]);
});

test.each([
    ['china', 24], ['taiwan', 6], ['japan', 5], ['india', 3], ['vietnam', 2], ['srilanka', 1], ['nepal', 1],
    ['korea', 1], ['indonesia', 1], ['georgia', 1], ['russia', 1], ['turkey', 1], ['iran', 1], ['kenya', 1], ['malawi', 1],
])('No tea of %s is missing', (country, count) => {
    expect(teaPlaces.filter((tea) => tea.country === country)).toHaveLength(count);
});

test('No country lacks a name in any language', () => {
    expect(teaPlaces.flatMap(({ country }) => LOCALES.filter((locale) => !messages[locale][`map.country.${country}`])))
        .toEqual([]);
});

test('No tea lacks a name, a date, a place or a story in any language', () => {
    expect(teaPlaces.flatMap((tea) => LOCALES.flatMap((locale) => ['name', 'created', 'place', 'story']
        .filter((field) => !tea[locale][field])
        .map((field) => `${tea.id} ${locale} ${field}`)))).toEqual([]);
});

test('No tea has a certainty the page cannot explain', () => {
    expect(teaPlaces.filter((tea) => !['confirmed', 'likely', 'disputed'].includes(tea.certainty))).toEqual([]);
});

test('No tea lacks a link to its source', () => {
    expect(teaPlaces.filter((tea) => !/^https?:\/\/\S+$/.test(tea.source))).toEqual([]);
});
