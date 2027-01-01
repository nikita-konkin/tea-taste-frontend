import { teaPlaces } from '../teaPlaces.js';
import { teaTypeSlugs } from '../teaTypes.js';
import { LOCALES } from '../../i18n/index.js';

test('No two teas share an address', () => {
    expect(new Set(teaPlaces.map((tea) => tea.id)).size).toBe(30);
});

test('No tea has a type the site does not know', () => {
    const slugs = teaTypeSlugs.map((type) => type.slug);
    expect(teaPlaces.filter((tea) => !slugs.includes(tea.type))).toEqual([]);
});

test('No tea lies outside China and Taiwan', () => {
    expect(teaPlaces.filter((tea) => tea.latitude < 18 || tea.latitude > 54
        || tea.longitude < 73 || tea.longitude > 135)).toEqual([]);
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
