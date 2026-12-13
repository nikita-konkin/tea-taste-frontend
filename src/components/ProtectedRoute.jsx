import React from 'react';
import { Navigate } from 'react-router-dom';
import { useT } from '../i18n/index.js';

const ProtectedRoute = ({ loggedIn, authPending, component: Component, ...props }) => {
  const { t, url } = useT();
  if (authPending) return <p role="status">{t('profile.loading')}</p>;
  return loggedIn ? <Component {...props} /> : <Navigate to={url('/sign-in')} replace />;
};

export default ProtectedRoute;