import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import ProtectedRoute from "./ProtectedRoute";
import ErrorBoundary from './ErrorBoundary.jsx';
import { mainApi } from "../utils/MainAPI.jsx";
import { formApi } from "../utils/FormAPI.jsx";
import Landing from './Landing.jsx';
import { LOCALES, LOCALE_PREFIX, localizePath, useLocalizedNavigate } from '../i18n/index.js';
import Navigation from './Navigation.jsx';
import Header from './Header.jsx';
// import Blog from './Blog.jsx';
import PopupMsg from './Popup.jsx';
import PageCount from './PageCount.jsx';
import { PopupProvider, usePopup } from './PopupContext.jsx';
import { MyFormConextProvider, useMyFormConext } from './MyFormConext.jsx';

// A reader downloads a page when they open it, so the front page does not wait
// for the form controls that only a writer needs.
const AccountDelete = lazy(() => import('./AccountDelete.jsx'));
const Admin = lazy(() => import('./Admin.jsx'));
const Forms = lazy(() => import('./Forms.jsx'));
const Login = lazy(() => import('./Login.jsx'));
const Privacy = lazy(() => import('./Privacy.jsx'));
const Profile = lazy(() => import('./Profile.jsx'));
const PublicForm = lazy(() => import('./PublicForm.jsx'));
const Registration = lazy(() => import('./Registration.jsx'));
const ResetPassword = lazy(() => import('./ResetPassword.jsx'));
const TeaMap = lazy(() => import('./TeaMap.jsx'));
const VkAuthDone = lazy(() => import('./VkAuthDone.jsx'));

// The steps of writing a tasting arrive together. If each came on its own, an
// update of the site between two steps would leave the writer without the next.
const TeaFormStage1 = lazy(() => import(/* webpackChunkName: "writing" */ './TeaFormStage1.jsx'));
const TeaFormStage2 = lazy(() => import(/* webpackChunkName: "writing" */ './TeaFormStage2.jsx'));
const MyFormInteraction = lazy(() => import(/* webpackChunkName: "writing" */ './MyFormInteraction.jsx'));
const VoiceImport = lazy(() => import(/* webpackChunkName: "writing" */ './VoiceImport.jsx'));

function App() {

  // Locale-aware: every navigate() below is written as a bare Russian path, and
  // this is what keeps a reader in /en or /zh when the app moves them.
  const navigate = useLocalizedNavigate();
  // The raw one, for the single case that is deliberately changing language:
  // the sign-in landing. Passing an already-localized path to `navigate` above
  // would not work — it strips the prefix and re-applies the current one.
  const navigateTo = useNavigate();

  return (
    <ErrorBoundary>
      <PopupProvider>
        <MyFormConextProvider>

          <AppContent navigate={navigate} navigateTo={navigateTo} />
          <PopupMsg />
          <PageCount />

        </MyFormConextProvider>
      </PopupProvider>
    </ErrorBoundary>
  );
}

function AppContent({ navigate, navigateTo }) {
  const { openPopup } = usePopup();
  const { updateAromasByIdCxt, updateTastesByIdCxt, updateBrewsByIdCxt, updateMyForms,
    updateRemovedFormById
  } = useMyFormConext();

  const [loggedIn, setLoggedIn] = useState(false);
  const [authPending, setAuthPending] = useState(() => localStorage.getItem('loggedIn') === 'true');
  const localStorageLoggedIn = loggedIn;

  useEffect(() => {
    localStorage.removeItem('token');
    if (localStorage.getItem('loggedIn') === 'true') {
      mainApi.getProfile()
        .then(() => setLoggedIn(true))
        .catch(() => {
          localStorage.setItem('loggedIn', false);
          setLoggedIn(false);
        })
        .finally(() => setAuthPending(false));
    }
  }, []);

  function clearLogin() {
    localStorage.setItem('loggedIn', false);
    setLoggedIn(false);
  }

  function handleRegistration(data) {
    mainApi.handleRegistration(data.name, data.pass, data.email)
      .then(res => {
        const authData = {
          email: data.email,
          password: data.pass
        };
        return handleAuthorization(authData);
      })
      .catch(err => {
        openPopup(err.message);
      });
  }

  function handleAuthorization(data, returnToDelete = false) {
    mainApi.handleAuthorization(data.email, data.password)
      .then(res => {
        if (res.ok && res.token) {
          localStorage.setItem('loggedIn', res.ok);
          setLoggedIn(true)
          // The one moment the saved language is applied. Signing in is a move
          // into the account, so the account's language decides where it lands;
          // reading a page is not, so no other navigation consults this. An
          // account that never chose (`''` — everyone who predates the setting)
          // stays in whatever language they were already reading.
          const destination = returnToDelete ? '/account/delete' : '/form_1';
          if (res.language) {
            navigateTo(localizePath(destination, res.language));
          } else {
            navigate(destination);
          }
        }
      })
      .catch(err => {
        openPopup(err.message);
      });
  }

  function handleLogOut() {

    // Clear local auth state even if /sign-out fails (e.g. the cookie has
    // already expired) — otherwise the user stays "logged in" locally.
    mainApi.handleLogOut()
      .catch(err => console.log(err))
      .finally(() => {
        clearLogin();
        navigate('/sign-in');
      });
  }

  function postFormStage1(data, formId) {

    formApi.postFormStage1(data, formId)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function postFormStage2Aroma(data, formId, brewId, aromaShadeId, publicAccess) {
    formApi.postFormStage2Aroma(data, formId, brewId, aromaShadeId, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function patchFormStage2Aroma(data, formId, brewId, aromaShadeId, aromaStage, publicAccess) {
    formApi.patchFormStage2Aroma(data, formId, brewId, aromaShadeId, aromaStage, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function postFormStage2Taste(data, formId, brewId, tasteShadeId, publicAccess) {
    formApi.postFormStage2Taste(data, formId, brewId, tasteShadeId, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function patchFormStage2Taste(data, formId, brewId, tasteShadeId, tasteStage, publicAccess) {
    formApi.patchFormStage2Taste(data, formId, brewId, tasteShadeId, tasteStage, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function postFormStage2Brew(data, formId, brewId, publicAccess) {
    formApi.postFormStage2Brew(data, formId, brewId, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  function patchFormStage2Brew(data, formId, brewId, publicAccess) {
    formApi.patchFormStage2Brew(data, formId, brewId, publicAccess)
      .then(res => {
      })
      .catch(err => console.log(err))
  }

  async function getAllFromAromaDB() {
    await formApi.getAllFromAromaDB()
      .then(res => {
        localStorage.setItem('aromaDB', JSON.stringify(res))
      })
      .catch(err => console.log(err))
  }

  async function getAllFromTasteDB() {
    await formApi.getAllFromTasteDB()
      .then(res => {
        localStorage.setItem('tasteDB', JSON.stringify(res))
      })
      .catch(err => console.log(err))
  }

  async function getAllMyForms() {
    await formApi.getAllMyForms()
      .then(res => {
        localStorage.setItem('myForms', JSON.stringify(res))
        updateMyForms(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getAllPublicForms(params = {}) {
    await formApi.getAllPublicForms(params)
      .then(res => {
        localStorage.setItem('publicForms', JSON.stringify(res))
        updateMyForms(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getAllMyBrewingsById(id) {
    await formApi.getAllMyBrewingsById(id)
      .then(res => {
        localStorage.setItem(`brews_${id}`, JSON.stringify(res))
        updateBrewsByIdCxt(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getPublicBrewingsById(id) {
    await formApi.getPublicBrewingsById(id)
      .then(res => {
        localStorage.setItem(`publicBrews_${id}`, JSON.stringify(res))
        updateBrewsByIdCxt(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getAllMyTastesById(id) {
    await formApi.getAllMyTastesById(id)
      .then(res => {
        localStorage.setItem(`tastes_${id}`, JSON.stringify(res))
        updateTastesByIdCxt(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getPublicTastesById(id) {
    await formApi.getPublicTastesById(id)
      .then(res => {
        localStorage.setItem(`publicTastes_${id}`, JSON.stringify(res))
        updateTastesByIdCxt(res)
      })
      .catch(err => { console.log(err) })
  }

  async function getAllMyAromasById(id) {
    await formApi.getAllMyAromasById(id)
      .then(res => {
        localStorage.setItem(`aromas_${id}`, JSON.stringify(res))
        updateAromasByIdCxt(res)

      })
      .catch(err => { console.log(err) })
  }

  async function getPublicAromasById(id) {
    await formApi.getPublicAromasById(id)
      .then(res => {
        localStorage.setItem(`publicAromas_${id}`, JSON.stringify(res))
        updateAromasByIdCxt(res)
      })
      .catch(err => { console.log(err) })
  }

  // Full update of a saved tea form; refreshes the list on success.
  // Errors are re-thrown so the edit dialog can show them.
  async function patchMyFormById(id, body) {
    return formApi.patchMyFormById(id, body)
      .then(res => {
        getAllMyForms()
        return res
      })
  }

  async function delMyFormById(id) {
    await formApi.delMyFormById(id)
      .then(res => {
        updateRemovedFormById(true)
        getAllMyForms()
      })
      .catch(err => { console.log(err) })
  }

  const FormNavigateNextSatge = () => {
    navigate('/form_2')
  }
  const FormNavigatePrevSatge = () => {
    navigate('/form_1')
  }
  const FormNavigateToInteracion = () => {
    navigate('/my_forms/formID')
  }
  const FormNavigateToFormInteraction = () => {
    navigate('/form_submit')
  }


  // The route table, written once and mounted once per language.
  //
  // Every path also exists under /en and /zh (LOCALE_PREFIX), so a language has
  // real addresses that can be linked to and indexed — the same reason the
  // feed's filters moved into the URL. Building it as an array rather than
  // repeating the JSX three times keeps the prop lists in one place; getting
  // them out of step between languages is exactly the bug this avoids.
  const routes = [
    /* A real page, not a redirect. `/` was <Navigate to="/blog">, which meant
       the site's most important URL served no HTML, no text and no links —
       nothing that does not run JavaScript could follow it, and a visitor
       arriving from a search landed in a wall of tasting cards with no sentence
       saying what any of it was. /blog is still the one address of the feed. */
    { path: '/', element: <Landing /> },
    { path: '/privacy', element: <Privacy /> },
    { path: '/map', element: <TeaMap /> },
    { path: '/form_1', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={TeaFormStage1} nextStage={FormNavigateNextSatge} navigation={Navigation} getAllFromAromaDB={getAllFromAromaDB} getAllFromTasteDB={getAllFromTasteDB} /> },
    { path: '/form_2', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={TeaFormStage2} nextStage={FormNavigateToFormInteraction} prevStage={FormNavigatePrevSatge} navigation={Navigation} /> },
    /* Importing a recording made outside the app. Its own page rather than a
       block on stage 1: the requirements a file has to meet are several
       sentences, and the wizard's first step is already long. */
    { path: '/voice_import', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={VoiceImport} /> },
    { path: '/form_submit', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={MyFormInteraction} navigateAfterSubmit={FormNavigatePrevSatge} postFormStage1={postFormStage1} postFormStage2Aroma={postFormStage2Aroma} patchFormStage2Aroma={patchFormStage2Aroma} postFormStage2Taste={postFormStage2Taste} patchFormStage2Taste={patchFormStage2Taste} postFormStage2Brew={postFormStage2Brew} patchFormStage2Brew={patchFormStage2Brew} /> },
    { path: '/profile', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={Profile} handleLogout={handleLogOut} /> },
    { path: '/account/delete', element: <AccountDelete onDeleted={clearLogin} /> },
    { path: '/admin', element: <ProtectedRoute loggedIn={loggedIn} authPending={authPending} component={Admin} /> },
    {
      path: '/my_forms',
      element: <ProtectedRoute authPending={authPending}
        loggedIn={loggedIn}
        component={Forms}
        isMyForms={true}
        isBlog={false}
        navigation={FormNavigateToInteracion}
        forms={getAllMyForms}
        brewingsById={getAllMyBrewingsById}
        tastesById={getAllMyTastesById}
        aromasById={getAllMyAromasById}
        delFormById={delMyFormById}
        patchFormById={patchMyFormById}
      />,
    },
    {
      path: '/blog',
      element: <Forms localStorageLoggedIn={localStorageLoggedIn}
        isMyForms={false}
        isBlog={true}
        navigation={FormNavigatePrevSatge}
        forms={getAllPublicForms}
        brewingsById={getPublicBrewingsById}
        tastesById={getPublicTastesById}
        aromasById={getPublicAromasById}
      />,
    },
    /* One page per tea type, with an address of its own — the feed's filter
       used to be component state, so a type could not be linked to or indexed.
       Declared before /blog/:sessionId so «type» matches as the literal segment
       it is rather than as a tasting's slug. */
    {
      path: '/blog/type/:typeSlug',
      element: <Forms localStorageLoggedIn={localStorageLoggedIn}
        isMyForms={false}
        isBlog={true}
        navigation={FormNavigatePrevSatge}
        forms={getAllPublicForms}
        brewingsById={getPublicBrewingsById}
        tastesById={getPublicTastesById}
        aromasById={getPublicAromasById}
      />,
    },
    { path: '/blog/:sessionId', element: <PublicForm /> },
    { path: '/reset-password', element: <ResetPassword /> },
    { path: '/oauth/vk', element: <VkAuthDone /> },
    { path: '/sign-in', element: <Login auth={handleAuthorization} /> },
    { path: '/sign-up', element: <Registration auth={handleRegistration} /> },
  ];

  return (
    <div className="root">
      <Suspense fallback={<Header />}>
        <Routes>
          {LOCALES.map((locale) => routes.map(({ path, element }) => {
            // '/' under a prefix is '/en', not '/en/' — one address per page.
            const prefix = LOCALE_PREFIX[locale];
            const full = path === '/' ? (prefix || '/') : `${prefix}${path}`;
            return <Route key={`${locale}:${path}`} path={full} element={element} />;
          }))}
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
