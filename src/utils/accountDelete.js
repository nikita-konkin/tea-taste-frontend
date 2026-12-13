export const returnsToAccountDelete = (search) =>
  new URLSearchParams(search).get('returnTo') === 'account-delete';

export const vkAuthUrl = (locale, returnToDelete = false) =>
  `${process.env.REACT_APP_API_URL || '/api'}/auth/vk?locale=${locale}${returnToDelete ? '&returnTo=account-delete' : ''}`;

