import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

const originalError = console.error;
const originalFetch = global.fetch;

jest.mock('../Landing.jsx', () => function Landing() {
    throw new Error('Cannot draw the home page');
});

afterEach(() => {
    console.error = originalError;
    global.fetch = originalFetch;
});

test('A page that cannot be drawn does not leave the site blank', () => {
    console.error = () => {};
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={['/en']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1, name: 'This page could not be shown' })).toBeInTheDocument();
});
