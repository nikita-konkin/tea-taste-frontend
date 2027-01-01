/* What the front page may not ask a reader to download. */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

jest.mock('@mui/material', () => {
    throw new Error('The form controls were loaded');
});

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

test('The front page does not wait for the form controls', () => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={['/en']}><App /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'See where teas were born' })).toBeInTheDocument();
});
