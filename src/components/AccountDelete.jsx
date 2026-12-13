import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header.jsx';
import PageMeta from './PageMeta.jsx';
import { mainApi } from '../utils/MainAPI.jsx';
import { vkAuthUrl } from '../utils/accountDelete.js';
import { useT } from '../i18n/index.js';

function AccountDelete({ onDeleted }) {
  const { t, url, locale } = useT();
  const [account, setAccount] = useState(undefined);
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    mainApi.getProfile().then(({ data, canConfirmVkDeletion }) => {
      if (active) setAccount({ ...data, canConfirmVkDeletion });
    }).catch((err) => {
      if (!active) return;
      setAccount(null);
      if (err.statusCode !== 401) setError('profile.loadFailed');
    });
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await mainApi.deleteAccount(account.vkId ? {} : { password });
      setDeleted(true);
      setPassword('');
      onDeleted();
    } catch (err) {
      if (err.statusCode === 401) setAccount(null);
      if (err.statusCode === 403 && account.vkId) {
        setAccount({ ...account, canConfirmVkDeletion: false });
      }
      setError(err.statusCode === 403 ? 'account.confirmFailed' : 'account.deleteFailed');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageMeta title={t('account.deleteTitle')} path="/account/delete" noIndex />
      <Header />
      <main className="authorization">
        <h1 className="authorization__header">{t('account.deleteTitle')}</h1>
        {deleted ? <p role="status">{t('account.deleted')}</p> : (
          <>
            <p>{t('account.warning')}</p>
            {error && <p role="alert">{t(error)}</p>}
            {account === undefined && <p role="status">{t('profile.loading')}</p>}
            {account === null && <Link to={url('/sign-in?returnTo=account-delete')}>{t('auth.signIn')}</Link>}
            {account && (
              <form className="authorization__fields-box" onSubmit={submit}>
                {account.vkId ? (
                  <>
                    <p>{t(account.canConfirmVkDeletion ? 'account.vkReady' : 'account.vkConfirm')}</p>
                    {!account.canConfirmVkDeletion && (
                      <a href={vkAuthUrl(locale, true)}>{t('auth.signInVk')}</a>
                    )}
                  </>
                ) : (
                  <label>
                    {t('auth.password')}
                    <input className="authorization__pass" type="password" autoComplete="current-password"
                      value={password} onChange={(event) => setPassword(event.target.value)} required />
                  </label>
                )}
                <button className="voicenote__button confirm__button_danger" type="submit"
                  disabled={pending || (Boolean(account.vkId) && !account.canConfirmVkDeletion)}>
                  {t('account.deleteTitle')}
                </button>
              </form>
            )}
          </>
        )}
      </main>
    </>
  );
}

export default AccountDelete;

