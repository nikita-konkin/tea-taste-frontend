/* The map of tea birthplaces: what a reader can find, choose, hide and read. */
import React from 'react';
import {
    act, fireEvent, render, screen, within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { teaPlaces } from '../../utils/teaPlaces.js';

const originalFetch = global.fetch;

beforeEach(() => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
});

afterEach(() => {
    global.fetch = originalFetch;
});

const open = async (path, region) => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    if (region) fireEvent.click(await screen.findByRole('button', { name: region }));
    return screen.findByRole('group', { name: /Карта мест|Map of the places|茶的诞生地地图/ });
};

test.each([
    ['/map', 'Где родился чай'],
    ['/en/map', 'Where teas were born'],
    ['/zh/map', '茶的诞生地'],
])('The map at %s is not missing its title', async (path, title) => {
    await open(path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
});

test('The whole world does not crowd the map with every pin', async () => {
    expect(within(await open('/en/map')).getAllByRole('button')).toHaveLength(15);
});

test('A shared pin does not hide how many teas it holds', async () => {
    expect(within(await open('/en/map')).getByRole('button', { name: 'Japan, teas: 5' })).toBeInTheDocument();
});

test('A shared pin does not stay shut when it is pressed', async () => {
    const map = await open('/map');
    fireEvent.click(within(map).getByRole('button', { name: 'Индия, чаёв: 3' }));
    expect(within(map).getByRole('button', { name: 'Дарджилинг' })).toBeInTheDocument();
});

test('A tea chosen in the list is never outside the view', async () => {
    const map = await open('/en/map');
    const list = within(screen.getByRole('list', { name: 'All teas on the map' }));
    expect(teaPlaces.map((tea) => tea.en.name).filter((name) => {
        fireEvent.click(list.getByText(name));
        return !map.querySelector(`[aria-pressed="true"][aria-label="${name}"]`);
    })).toEqual([]);
});

test('Choosing a pin does not leave another tea on the card', async () => {
    const map = await open('/en/map', 'China');
    fireEvent.click(within(map).getByRole('button', { name: 'Keemun' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Keemun' })).toBeInTheDocument();
});

test('A pin does not need a mouse', async () => {
    const map = await open('/map', 'Китай');
    fireEvent.keyDown(within(map).getByRole('button', { name: 'Дянь Хун' }), { key: 'Enter' });
    expect(screen.getByRole('heading', { level: 2, name: 'Дянь Хун' })).toBeInTheDocument();
});

test('Hiding a type does not leave its pins on the map', async () => {
    const map = await open('/en/map', 'China');
    fireEvent.click(screen.getByRole('button', { name: 'Green tea' }));
    expect(within(map).queryByRole('button', { name: 'West Lake Dragon Well' })).not.toBeInTheDocument();
});

test('The Taiwan view does not hide any Taiwanese tea', async () => {
    const map = await open('/en/map', 'Taiwan');
    expect(within(map).getAllByRole('button').map((pin) => pin.getAttribute('aria-label')))
        .toEqual(expect.arrayContaining(['Dong Ding Oolong', 'Wenshan Baozhong', 'Oriental Beauty',
            'Muzha Tieguanyin', 'Alishan High Mountain Tea', 'Ruby (Taiwan Tea No. 18)']));
});

test('Two quick moves of a finger do not lose the first one', async () => {
    const map = await open('/en/map');
    const shift = () => Number(map.querySelector('g').getAttribute('transform').match(/translate\(([-\d.]+)/)[1]);
    const touch = (type, clientX) => {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 90 });
        Object.defineProperty(event, 'pointerId', { value: 7 });
        map.dispatchEvent(event);
    };
    map.setPointerCapture = () => {};
    const before = shift();
    act(() => touch('pointerdown', 100));
    act(() => { touch('pointermove', 131); touch('pointermove', 173); });
    expect(shift() - before).toBeCloseTo(73, 5);
});

test('A disputed birthplace is not presented as certain', async () => {
    const map = await open('/en/map', 'Taiwan');
    fireEvent.click(within(map).getByRole('button', { name: 'Oriental Beauty' }));
    expect(screen.getByText('Disputed: no single birthplace is proven')).toBeInTheDocument();
});

test('The card does not drop the reader language on the way to tastings', async () => {
    const map = await open('/zh/map', '中国大陆');
    fireEvent.click(within(map).getByRole('button', { name: '普洱熟茶' }));
    expect(within(screen.getByRole('article')).getByRole('link', { name: '普洱茶' }))
        .toHaveAttribute('href', '/zh/blog/type/puer');
});

test('The list below the map does not miss a tea', async () => {
    await open('/map');
    expect(within(screen.getByRole('list', { name: 'Все чаи на карте' })).getAllByRole('button')).toHaveLength(teaPlaces.length);
});

test('A tea hidden on the map cannot stay hidden after it is chosen in the list', async () => {
    const map = await open('/en/map');
    fireEvent.click(screen.getByRole('button', { name: 'Red tea' }));
    fireEvent.click(within(screen.getByRole('list', { name: 'All teas on the map' })).getByRole('button', { name: 'Keemun' }));
    expect(within(map).getByRole('button', { name: 'Keemun' })).toHaveAttribute('aria-pressed', 'true');
});

test('The front page does not hide the map', () => {
    render(<MemoryRouter initialEntries={['/en']}><App /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'See where teas were born' })).toHaveAttribute('href', '/en/map');
});

test('The menu does not hide the map', () => {
    render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>);
    fireEvent.click(screen.getByLabelText('Открыть меню'));
    expect(within(screen.getByRole('navigation', { name: 'Главное меню' })).getByRole('link', { name: 'Карта чая' }))
        .toHaveAttribute('href', '/map');
});
