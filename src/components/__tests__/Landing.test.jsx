import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

const originalFetch = global.fetch;
const release = 'https://github.com/nikita-konkin/tea-taste-android/releases/latest';

afterEach(() => {
    global.fetch = originalFetch;
});

test.each([
    ['/', 'Скачать для Android'],
    ['/en', 'Get the Android app'],
    ['/zh', '下载 Android 应用'],
])('The front page at %s offers the Android app', async (path, name) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

    expect(await screen.findByRole('link', { name })).toHaveAttribute('href', release);
});

test.each([
    ['/privacy', 'Приложение для Android'],
    ['/en/privacy', 'Android app'],
    ['/zh/privacy', 'Android 应用'],
])('The footer at %s links to the Android app', async (path, name) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

    expect(within(await screen.findByRole('contentinfo')).getByRole('link', { name })).toHaveAttribute('href', release);
});
