import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

test.each([
    ['', 'Политика конфиденциальности', 'Какие данные мы храним', 'Удалить аккаунт', 'Вход'],
    ['/en', 'Privacy policy', 'Data we store', 'Delete account', 'Sign in'],
    ['/zh', '隐私政策', '我们存储的数据', '删除账户', '登录'],
])('The public privacy page at %s/privacy links to localized account deletion', async (
    prefix, title, dataTitle, deleteTitle, signIn,
) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[`${prefix}/privacy`]}><App /></MemoryRouter>);

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: dataTitle })).toBeInTheDocument();
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: title }))
        .toHaveAttribute('href', `${prefix}/privacy`);

    const link = screen.getByRole('link', { name: deleteTitle });
    expect(link).toHaveAttribute('href', `${prefix}/account/delete`);
    fireEvent.click(link);

    expect(await screen.findByRole('heading', { level: 1, name: deleteTitle })).toHaveTextContent(deleteTitle);
    expect(await screen.findByRole('link', { name: signIn }))
        .toHaveAttribute('href', `${prefix}/sign-in?returnTo=account-delete`);
});

test.each([
    ['', 'Политика конфиденциальности'],
    ['/en', 'Privacy policy'],
    ['/zh', '隐私政策'],
])('The privacy page at %s/privacy names the speech recognition provider', async (prefix, title) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[`${prefix}/privacy`]}><App /></MemoryRouter>);

    expect(within(await screen.findByRole('main')).getByText(/Yandex SpeechKit/)).toBeInTheDocument();
});

test.each([[''], ['/en'], ['/zh']])('The privacy page at %s/privacy offers a contact email', async (prefix) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[`${prefix}/privacy`]}><App /></MemoryRouter>);

    expect(within(await screen.findByRole('main')).getByRole('link', { name: 'niki-konkin@yandex.ru' }))
        .toHaveAttribute('href', 'mailto:niki-konkin@yandex.ru');
});

test.each([
    ['', /использует микрофон/],
    ['/en', /uses the microphone/],
    ['/zh', /使用麦克风/],
])('The privacy page at %s/privacy says the Android app records voice notes', async (prefix, text) => {
    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    render(<MemoryRouter initialEntries={[`${prefix}/privacy`]}><App /></MemoryRouter>);

    expect(within(await screen.findByRole('main')).getByText(text)).toBeInTheDocument();
});
