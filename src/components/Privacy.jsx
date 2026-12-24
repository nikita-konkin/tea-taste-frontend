import React from 'react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/index.js';
import Header from './Header.jsx';
import PageMeta from './PageMeta.jsx';
import SiteFooter from './SiteFooter.jsx';

function Privacy() {
    const { t, url } = useT();

    return (
        <>
            <PageMeta title={t('privacy.title')} description={t('privacy.description')} path="/privacy" />
            <Header />
            <main className="myforms landing">
                <h1 className="landing__title">{t('privacy.title')}</h1>
                <p className="landing__lead">{t('privacy.description')}</p>

                <h2 className="landing__subtitle">{t('privacy.dataTitle')}</h2>
                <ul className="landing__steps">
                    <li>{t('privacy.accountData')}</li>
                    <li>{t('privacy.tastingData')}</li>
                    <li>{t('privacy.visibility')}</li>
                </ul>

                <h2 className="landing__subtitle">{t('privacy.voiceTitle')}</h2>
                <p className="landing__lead">{t('privacy.voice')}</p>

                <h2 className="landing__subtitle">{t('privacy.androidTitle')}</h2>
                <p className="landing__lead">{t('privacy.androidStorage')}</p>
                <p className="landing__lead">{t('privacy.androidAudio')}</p>

                <h2 className="landing__subtitle">{t('privacy.analyticsTitle')}</h2>
                <p className="landing__lead">{t('privacy.analytics')}</p>

                <h2 className="landing__subtitle">{t('privacy.deletionTitle')}</h2>
                <p className="landing__lead">{t('privacy.deletion')}</p>
                <p className="landing__lead">
                    <Link className="landing__cta landing__cta_ghost" to={url('/account/delete')}>
                        {t('account.deleteTitle')}
                    </Link>
                </p>

                <p className="landing__lead">
                    {t('privacy.contact')} <a href="mailto:niki-konkin@yandex.ru">niki-konkin@yandex.ru</a>
                </p>
                <p className="landing__lead">{t('privacy.updates')}</p>
            </main>
            <SiteFooter />
        </>
    );
}

export default Privacy;
