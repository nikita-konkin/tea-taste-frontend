import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AccountDelete from '../AccountDelete.jsx';
import { PopupProvider } from '../PopupContext.jsx';
import App from '../App.jsx';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  localStorage.clear();
});

function showPage(data) {
  const requests = [];
  global.fetch = async (url, options) => {
    requests.push([url, options]);
    return {
      ok: Boolean(data) || options.method === 'DELETE',
      status: data ? 200 : 401,
      json: async () => ({ data }),
    };
  };
  render(<MemoryRouter initialEntries={['/en/account/delete']}>
    <PopupProvider><AccountDelete onDeleted={() => {}} /></PopupProvider>
  </MemoryRouter>);
  return requests;
}

test('A signed-out visitor can sign in and return to the deletion page.', async () => {
  showPage(null);
  expect(await screen.findByRole('link', { name: 'Sign in' }))
    .toHaveAttribute('href', '/en/sign-in?returnTo=account-delete');
});

test('The email account form submits the entered confirmation password.', async () => {
  const requests = showPage({ name: 'River' });
  fireEvent.change(await screen.findByLabelText('Password'), { target: { value: 'Notch!724' } });
  fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
  await screen.findByText('Your account and its data have been deleted.');
  expect(requests.find(([, options]) => options.method === 'DELETE')?.[1].body)
    .toBe('{"password":"Notch!724"}');
});

test('A VK account can return after signing in with VK again.', async () => {
  showPage({ vkId: '879421' });
  expect(await screen.findByRole('link', { name: 'Sign in with VK ID' }))
    .toHaveAttribute('href', '/api/auth/vk?locale=en&returnTo=account-delete');
});



test.each([false, true])('A visitor with a rejected or missing cookie is sent to sign-in (%s).', async (hasCachedLogin) => {
  if (hasCachedLogin) localStorage.setItem('loggedIn', 'true');
  global.fetch = async () => ({ ok: false, status: 401, json: async () => ({ message: 'Sign in' }) });
  render(<MemoryRouter initialEntries={['/en/profile']}><App /></MemoryRouter>);
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
});


test('An email login started from the deletion page returns to that page.', async () => {
  global.fetch = async (url) => ({
    ok: url.endsWith('/sign-in'),
    status: url.endsWith('/sign-in') ? 200 : 401,
    json: async () => ({ ok: true, token: 'example', language: 'en' }),
  });
  render(<MemoryRouter initialEntries={['/en/sign-in?returnTo=account-delete']}><App /></MemoryRouter>);
  fireEvent.change(await screen.findByPlaceholderText('Email'), { target: { value: 'river@example.com' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'Notch!724' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('heading', { name: 'Delete account' })).toBeInTheDocument();
});
