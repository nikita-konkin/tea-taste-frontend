import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from '../ErrorBoundary.jsx';

const originalError = console.error;

beforeEach(() => { console.error = () => {}; });
afterEach(() => { console.error = originalError; });

function Broken() {
    throw new Error('Cannot draw this tasting');
}

const show = (path) => render(
    <MemoryRouter initialEntries={[path]}>
        <Link to="/blog">elsewhere</Link>
        <ErrorBoundary>
            <Routes>
                <Route path="/blog" element={<p>feed</p>} />
                <Route path="*" element={<Broken />} />
            </Routes>
        </ErrorBoundary>
    </MemoryRouter>,
);

test.each([
    ['/profile', 'Не удалось показать страницу'],
    ['/en/profile', 'This page could not be shown'],
    ['/zh/profile', '无法显示此页面'],
])('A display error at %s shows a translated message', (path, title) => {
    show(path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
});

test.each([
    ['/profile', 'На главную', '/'],
    ['/en/profile', 'Go to the home page', '/en'],
    ['/zh/profile', '返回首页', '/zh'],
])('A display error at %s links to the home page in the same language', (path, name, home) => {
    show(path);
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', home);
});

test('A display error offers to reload the page', () => {
    show('/en/profile');
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeEnabled();
});

test('Moving to a working page removes the error message', () => {
    show('/en/profile');
    fireEvent.click(screen.getByRole('link', { name: 'elsewhere' }));
    expect(screen.getByText('feed')).toBeInTheDocument();
});

test('A working page is shown without an error message', () => {
    show('/blog');
    expect(screen.getByText('feed')).toBeInTheDocument();
});
