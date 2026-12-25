import React from 'react';
import { useLocation } from 'react-router-dom';
import { useT } from '../i18n/index.js';

function ErrorScreen() {
    const { t, url } = useT();

    return (
        <main className="myforms landing">
            <h1 className="landing__title">{t('error.displayTitle')}</h1>
            <p className="landing__lead">{t('error.displayText')}</p>
            <div className="landing__actions">
                <button type="button" className="landing__cta" onClick={() => window.location.reload()}>
                    {t('error.reload')}
                </button>
                <a className="landing__cta landing__cta_ghost" href={url('/')}>{t('error.home')}</a>
            </div>
        </main>
    );
}

/** Replaces a page that failed to draw until the reader moves to another address. */
class Boundary extends React.Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(previous) {
        if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false });
    }

    render() {
        return this.state.failed ? <ErrorScreen /> : this.props.children;
    }
}

function ErrorBoundary({ children }) {
    return <Boundary path={useLocation().pathname}>{children}</Boundary>;
}

export default ErrorBoundary;
