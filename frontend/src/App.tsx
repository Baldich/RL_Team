import './App.css';
import { useEffect, useState } from 'react';
import { getSession, logout } from './auth';
import type { RegisteredUser } from './auth';
import RegistrationForm from './components/RegistrationForm';
import LoginForm from './components/LoginForm';
import Catalog from './components/Catalog';
import VideoDetailPage from './components/VideoDetailPage';
import ProfilePage from './components/ProfilePage';
import UploadVideoPage from './components/UploadVideoPage';
import AnalyticsPage from './components/AnalyticsPage';
import PlaylistsPage from './components/PlaylistsPage';
import SubscriptionsPage from './components/SubscriptionsPage';
import { useTheme } from './theme';

function App() {
  const [user, setUser] = useState<RegisteredUser | null>(null);
  const [path, setPath] = useState(window.location.pathname);
  const [sessionLoading, setSessionLoading] = useState(true);
  const { theme, toggleTheme } = useTheme();
  const privateRoute = ['/upload', '/analytics', '/playlists', '/subscriptions'].includes(path);

  useEffect(() => {
    let active = true;
    getSession()
      .then((session) => {
        if (active) setUser(session);
      })
      .catch(() => {
        // A failed session lookup leaves registration available to visitors.
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  function navigate(nextPath: string) {
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  }

  useEffect(() => {
    if (privateRoute && !sessionLoading && !user) {
      window.history.replaceState({}, '', '/login');
      setPath('/login');
    }
  }, [privateRoute, sessionLoading, user]);

  const detailMatch = path.match(/^\/videos\/([^/]+)$/);
  const detailId = detailMatch ? Number(detailMatch[1]) : null;
  const detailPath = detailMatch ? detailMatch[1] : null;
  const isDetailRoute = detailPath !== null;
  const validDetailId = detailId !== null && Number.isInteger(detailId) && detailId > 0 ? detailId : null;
  const profileMatch = path.match(/^\/users\/([1-9]\d*)$/);
  const publicProfileId = profileMatch ? Number(profileMatch[1]) : null;
  const profileRoute = path === '/profile' || path.startsWith('/users/');

  return (
    <div className="App">
      <header className="App-header">
        <a
          className="brand"
          href="/"
          aria-label="ProTube home"
          onClick={(event) => {
            event.preventDefault();
            navigate('/');
          }}
        >
          <span className="brand-icon" aria-hidden="true">
            &#9654;
          </span>
          <span>ProTube</span>
        </a>
        <nav className="user-navigation" aria-label="User navigation">
          {user ? (
            <>
              <div className="header-navigation header-navigation--library" aria-label="Library navigation">
                <a
                  href="/playlists"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/playlists');
                  }}
                >
                  My playlists
                </a>
                <a
                  href="/subscriptions"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/subscriptions');
                  }}
                >
                  Subscriptions
                </a>
              </div>
              <div className="header-navigation header-navigation--account" aria-label="Account navigation">
                <a
                  className="header-action-primary"
                  href="/upload"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/upload');
                  }}
                >
                  Upload Video
                </a>
                <a
                  href="/profile"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/profile');
                  }}
                >
                  My profile
                </a>
                <a
                  href="/analytics"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate('/analytics');
                  }}
                >
                  My analytics
                </a>
              </div>
              <div className="header-account-tools">
                <button className="header-theme-button" type="button" onClick={toggleTheme}>
                  {theme === 'dark' ? 'Light theme' : 'Dark theme'}
                </button>
                <p role="status" title={user.email}>
                  Signed in as {user.email}
                </p>
                <button className="header-logout" type="button" onClick={() => logout().then(() => setUser(null))}>
                  Log out
                </button>
              </div>
            </>
          ) : (
            <>
              <button className="header-theme-button" type="button" onClick={toggleTheme}>
                {theme === 'dark' ? 'Light theme' : 'Dark theme'}
              </button>
              <a
                href="/login"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('/login');
                }}
              >
                Log in
              </a>
              <a
                href="/register"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('/register');
                }}
              >
                Register
              </a>
            </>
          )}
        </nav>
      </header>
      <main className="App-content">
        {sessionLoading ? (
          <p role="status">Checking session...</p>
        ) : privateRoute && !user ? (
          <p role="status">Redirecting to login...</p>
        ) : path === '/playlists' ? (
          <PlaylistsPage key={user?.id} onOpenVideo={(id) => navigate(`/videos/${id}`)} />
        ) : path === '/subscriptions' ? (
          <SubscriptionsPage key={user?.id} onOpenChannel={(id) => navigate(`/users/${id}`)} />
        ) : path === '/analytics' ? (
          <AnalyticsPage onOpenVideo={(id) => navigate(`/videos/${id}`)} onBack={() => navigate('/')} />
        ) : path === '/upload' ? (
          <UploadVideoPage
            onUploaded={(id) => navigate(`/videos/${id}`)}
            onLogin={() => {
              setUser(null);
              navigate('/login');
            }}
            onBack={() => navigate('/')}
          />
        ) : path === '/register' ? (
          <RegistrationForm
            onRegistered={(registered) => {
              setUser(registered);
              navigate('/');
            }}
          />
        ) : path === '/login' ? (
          <LoginForm
            onLoggedIn={(loggedIn) => {
              setUser(loggedIn);
              navigate('/');
            }}
          />
        ) : profileRoute &&
          (path === '/profile' || (publicProfileId !== null && Number.isSafeInteger(publicProfileId))) ? (
          <ProfilePage
            key={`${path}:${user?.id ?? 'visitor'}`}
            profileId={publicProfileId}
            user={user}
            onLogin={() => navigate('/login')}
            onBack={() => navigate('/')}
            onOpenVideo={(id) => navigate(`/videos/${id}`)}
          />
        ) : profileRoute ? (
          <section role="alert">
            <h1>Profile not found</h1>
          </section>
        ) : isDetailRoute && validDetailId ? (
          <VideoDetailPage
            key={`${validDetailId}:${user?.id ?? 'visitor'}`}
            videoId={validDetailId}
            onBack={() => navigate('/')}
            user={user}
            onLoginRequest={() => navigate('/login')}
            onOpenChannel={(id) => navigate(`/users/${id}`)}
          />
        ) : isDetailRoute ? (
          <section role="alert" aria-labelledby="video-not-found-title">
            <h1 id="video-not-found-title">Video not found</h1>
            <p>The video you requested is not available.</p>
            <button type="button" onClick={() => navigate('/')}>
              Back to catalog
            </button>
          </section>
        ) : (
          <Catalog onOpenVideo={(videoId) => navigate(`/videos/${videoId}`)} />
        )}
      </main>
    </div>
  );
}

export default App;
