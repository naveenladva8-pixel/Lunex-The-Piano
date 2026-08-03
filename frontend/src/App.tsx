import React, { useEffect } from 'react';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Route, Switch, Redirect } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import { useAuthStore } from './store/auth.store';
import { usePairStore } from './store/pair.store';
import { getSocket, disconnectSocket } from './services/socket';
import { useUIStore } from './store/ui.store';
import api from './services/api';

// Pages
import PianoLockPage from './pages/piano/PianoLock';
import RegisterPage from './pages/auth/RegisterPage';
import LoginPage from './pages/auth/LoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import PairScreen from './pages/pair/PairScreen';
import HomePage from './pages/home/HomePage';
import ChatPage from './pages/chat/ChatPage';
import CallPage from './pages/call/CallPage';
import MemoriesPage from './pages/memories/MemoriesPage';
import LettersPage from './pages/letters/LettersPage';
import FridgePage from './pages/fridge/FridgePage';
import CalendarPage from './pages/calendar/CalendarPage';
import WishlistPage from './pages/wishlist/WishlistPage';
import NotesPage from './pages/notes/NotesPage';
import VoiceNotesPage from './pages/voice-notes/VoiceNotesPage';
import FilesPage from './pages/files/FilesPage';
import SettingsPage from './pages/settings/SettingsPage';
import RoomsPage from './pages/rooms/RoomsPage';
import ProfileSettingsPage from './pages/settings/ProfileSettingsPage';
import SessionsPage from './pages/settings/SessionsPage';
import WallpaperPage from './pages/settings/WallpaperPage';
import PairSettingsPage from './pages/settings/PairSettingsPage';
import StorageSettingsPage from './pages/settings/StorageSettingsPage';
import SideNav from './components/ui/SideNav';

import '@ionic/react/css/core.css';
import './theme/globals.css';

setupIonicReact({ mode: 'ios' });

const IncomingCallOverlay: React.FC = () => {
  const incomingCall    = useUIStore((s) => s.incomingCall);
  const setIncomingCall = useUIStore((s) => (s as any).setIncomingCall);

  if (!incomingCall) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[300] flex items-end justify-center pb-10 px-6"
        style={{ background: 'rgba(9,9,9,0.72)', backdropFilter: 'blur(16px)' }}
      >
        <div
          className="w-full max-w-sm p-6 rounded-3xl text-center space-y-5"
          style={{ background: 'rgba(22,23,28,0.96)', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}
        >
          <div className="text-4xl">{incomingCall.type === 'VIDEO' ? '📹' : '📞'}</div>
          <div>
            <p className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>{incomingCall.caller?.displayName}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Incoming {incomingCall.type.toLowerCase()} call</p>
          </div>
          <div className="flex gap-6 justify-center">
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => setIncomingCall(null)}
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,69,58,0.18)', border: '1.5px solid rgba(255,69,58,0.35)' }}
              >
                <span className="text-2xl">📵</span>
              </button>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Decline</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => {
                  const call = incomingCall;
                  setIncomingCall(null);
                  window.location.href = `/call?callId=${call.callId}&isIncoming=true&type=${call.type}`;
                }}
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(52,199,89,0.18)', border: '1.5px solid rgba(52,199,89,0.35)' }}
              >
                <span className="text-2xl">📞</span>
              </button>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Accept</span>
            </div>
          </div>
        </div>
      </div>
    </AnimatePresence>
  );
};

const ProtectedRoute: React.FC<{
  path: string;
  component: React.ComponentType<any>;
  requirePair?: boolean;
  exact?: boolean;
}> = ({ path, component: Component, requirePair = false, exact = false }) => {
  const { isAuthenticated, isPianoUnlocked } = useAuthStore();
  const { pair } = usePairStore();

  return (
    <Route
      path={path}
      exact={exact}
      render={(props) => {
        if (!isAuthenticated) return <Redirect to="/login" />;
        if (!isPianoUnlocked) return <Redirect to="/piano" />;
        if (requirePair && !pair) return <Redirect to="/pair" />;
        return <Component {...props} />;
      }}
    />
  );
};

const App: React.FC = () => {
  const { isAuthenticated, isPianoUnlocked, accessToken } = useAuthStore();
  const { setPair } = usePairStore();
  const { setIncomingCall } = useUIStore() as any;

  useEffect(() => {
    if (isAuthenticated && isPianoUnlocked && accessToken) {
      initializeApp();
    }
    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, isPianoUnlocked, accessToken]);

  const initializeApp = async () => {
    try {
      const { data } = await api.get('/pair/active');
      if (data.data) setPair(data.data);
    } catch {}

    const socket = getSocket();

    socket.on('call:incoming', (data: any) => {
      setIncomingCall({
        callId: data.callId,
        type: data.type,
        caller: data.initiator,
      });
    });
  };

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Switch>
            {/* Public routes */}
            <Route exact path="/login" component={LoginPage} />
            <Route exact path="/register" component={RegisterPage} />
            <Route exact path="/forgot-password" component={ForgotPasswordPage} />
            <Route exact path="/verify-email" component={VerifyEmailPage} />
            <Route exact path="/reset-password" component={ResetPasswordPage} />

            {/* Piano lock */}
            <Route exact path="/piano" component={PianoLockPage} />

            {/* Pair screen */}
            <Route
              exact
              path="/pair"
              render={() => {
                if (!isAuthenticated) return <Redirect to="/login" />;
                if (!isPianoUnlocked) return <Redirect to="/piano" />;
                return <PairScreen />;
              }}
            />

            {/* Settings sub-pages */}
            <ProtectedRoute path="/settings/profile" component={ProfileSettingsPage} />
            <ProtectedRoute path="/settings/sessions" component={SessionsPage} />
            <ProtectedRoute path="/settings/wallpaper" component={WallpaperPage} />
            <ProtectedRoute path="/settings/pair" component={PairSettingsPage} />
            <ProtectedRoute path="/settings/storage" component={StorageSettingsPage} />
            <ProtectedRoute path="/settings" component={SettingsPage} />

            {/* Main protected routes */}
            <ProtectedRoute path="/home" component={HomePage} requirePair />
            <ProtectedRoute path="/rooms" component={RoomsPage} requirePair />
            <ProtectedRoute path="/chat" component={ChatPage} requirePair />
            <ProtectedRoute path="/call" component={CallPage} requirePair />
            <ProtectedRoute path="/memories" component={MemoriesPage} requirePair />
            <ProtectedRoute path="/letters" component={LettersPage} requirePair />
            <ProtectedRoute path="/fridge" component={FridgePage} requirePair />
            <ProtectedRoute path="/calendar" component={CalendarPage} requirePair />
            <ProtectedRoute path="/wishlist" component={WishlistPage} requirePair />
            <ProtectedRoute path="/notes" component={NotesPage} requirePair />
            <ProtectedRoute path="/voice-notes" component={VoiceNotesPage} requirePair />
            <ProtectedRoute path="/files" component={FilesPage} requirePair />

            {/* Root redirect */}
            <Route exact path="/">
              {isAuthenticated && isPianoUnlocked ? (
                <Redirect to="/home" />
              ) : isAuthenticated ? (
                <Redirect to="/piano" />
              ) : (
                <Redirect to="/login" />
              )}
            </Route>
          </Switch>
        </IonRouterOutlet>
        <SideNav />
      </IonReactRouter>

      <IncomingCallOverlay />
    </IonApp>
  );
};

export default App;
