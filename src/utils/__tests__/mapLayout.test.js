import {
    fitted, gathered, placed, projected, spread, zoomed,
} from '../mapLayout.js';

const distance = (one, two) => Math.hypot(one.x - two.x, one.y - two.y);

test('A place further north is not drawn below a southern one', () => {
    expect(projected(110, 35)[1]).toBeLessThan(projected(110, 22)[1]);
});

test('A region is not cut off by the edge of the map', () => {
    const frame = fitted([116.3, 24.1, 120.7, 28.3], [411, 397], 23);
    const [x, y] = projected(120.7, 24.1);
    expect([x * frame.scale + frame.x <= 389, y * frame.scale + frame.y <= 375]).toEqual([true, true]);
});

test('Zooming does not move the point under the finger', () => {
    const frame = zoomed({ scale: 20, x: 13, y: 47 }, 1.7, [205, 131]);
    expect((205 - frame.x) / frame.scale).toBeCloseTo((205 - 13) / 20, 6);
});

test('Zooming does not go past the closest view', () => {
    expect(zoomed({ scale: 300, x: 0, y: 0 }, 90, [0, 0]).scale).toBe(600);
});

test('Two teas from one village do not cover each other', () => {
    const [one, two] = spread([{ x: 77, y: 91 }, { x: 77, y: 91 }], 25, [400, 300]);
    expect(distance(one, two)).toBeGreaterThan(24.9);
});

test('A spread pin does not lose its true place', () => {
    const [one] = spread([{ x: 77, y: 91 }, { x: 78, y: 91 }], 25, [400, 300]);
    expect([one.trueX, one.trueY]).toEqual([77, 91]);
});

test('A name is not written over another name', () => {
    const names = placed([
        { id: 'one', options: [[10, 10, 60, 25]] },
        { id: 'two', options: [[30, 12, 90, 27], [30, 40, 90, 55]] },
    ], [], [200, 100]);
    expect(names.two).toBe(1);
});

test('A name without free space is not written', () => {
    expect(placed([{ id: 'one', options: [[10, 10, 60, 25]] }], [[0, 0, 200, 100]], [200, 100])).toEqual({});
});

const assam = { id: 'assam', country: 'india', longitude: 95.1, latitude: 27.5 };
const nilgiri = { id: 'nilgiri', country: 'india', longitude: 76.7, latitude: 11.3 };
const uva = { id: 'uva', country: 'srilanka', longitude: 81.1, latitude: 6.9 };

test('A view from far away does not show two pins for one country', () => {
    expect(gathered([assam, uva, nilgiri], 5.3).map(({ id }) => id)).toEqual(['india', 'uva']);
});

test('A shared pin does not stand away from its teas', () => {
    expect(gathered([assam, nilgiri], 5.3)[0].longitude).toBeCloseTo(85.9, 6);
});

test('A close view does not hide a tea behind its country', () => {
    expect(gathered([assam, uva, nilgiri], 31).map(({ id }) => id)).toEqual(['assam', 'uva', 'nilgiri']);
});
