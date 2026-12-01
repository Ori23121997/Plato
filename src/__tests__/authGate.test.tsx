import { Stack } from 'expo-router';
import { act, cleanup, renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';

import AuthLayout from '../../app/(auth)/_layout';
import RootLayout from '../../app/_layout';
import Index from '../../app/index';

// The real root layout and index route, with a fake auth status and stand-in screens. Checks that
// each status can only reach its own screens (Stack.Protected), including via deep links.
jest.mock('../features/auth/AuthProvider', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  let status = 'signedOut';
  const subs = new Set<() => void>();
  const subscribe = (cb: () => void) => {
    subs.add(cb);
    return () => subs.delete(cb);
  };
  return {
    AuthProvider: ({ children }: { children: React.ReactNode }) => children,
    useAuth: () => ({
      status: React.useSyncExternalStore(subscribe, () => status),
      session: null,
      refreshProfile: async () => {},
    }),
    mockSetStatus: (s: string) => {
      status = s;
      subs.forEach((f) => f());
    },
  };
});
const { mockSetStatus } = jest.requireMock('../features/auth/AuthProvider');

const stub = (label: string) =>
  function Stub() {
    return <Text>{label}</Text>;
  };

// Group layouts matter: without them the root stack would see "(tabs)/workout" instead of the
// "(tabs)" screen that Stack.Protected guards. The real tab bar is swapped for a plain stack.
const routes = {
  _layout: RootLayout,
  index: Index,
  '(auth)/_layout': AuthLayout,
  '(tabs)/_layout': function TabsStub() {
    return <Stack screenOptions={{ headerShown: false }} />;
  },
  '(auth)/welcome': stub('welcome'),
  '(auth)/sign-in': stub('sign-in'),
  'complete-profile': stub('complete-profile'),
  '(tabs)/workout': stub('workout'),
  '(tabs)/history': stub('history'),
  session: stub('session'),
  'settings/index': stub('settings'),
};

const open = async (status: string, url = '/') => {
  mockSetStatus(status);
  return renderRouter(routes, { initialUrl: url });
};

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
});

it('while loading, nothing is shown (the splash screen stays up)', async () => {
  await open('loading');
  for (const label of ['welcome', 'complete-profile', 'workout']) expect(screen.queryByText(label)).toBeNull();
});

// Rendering resolves before the redirect settles, so wait for the screen before reading the path.
const shows = async (label: string, r: { getPathname(): string }, path: string) => {
  expect(await screen.findByText(label)).toBeTruthy();
  expect(r.getPathname()).toBe(path);
};

it('signed out: lands on welcome', async () => {
  await shows('welcome', await open('signedOut'), '/welcome');
});

it('signed out: a deep link into the app goes to welcome instead', async () => {
  await shows('welcome', await open('signedOut', '/session'), '/welcome');
  expect(screen.queryByText('session')).toBeNull();
});

it('no profile yet: lands on complete-profile', async () => {
  await shows('complete-profile', await open('needsProfile'), '/complete-profile');
});

it('no profile yet: a deep link to the tabs goes to complete-profile instead', async () => {
  await shows('complete-profile', await open('needsProfile', '/workout'), '/complete-profile');
  expect(screen.queryByText('workout')).toBeNull();
});

it('ready: lands on the workout tab', async () => {
  await shows('workout', await open('ready'), '/workout');
});

it('ready: a deep link to the auth screens goes to the app instead', async () => {
  await shows('workout', await open('ready', '/welcome'), '/workout');
  expect(screen.queryByText('welcome')).toBeNull();
});

it('signing out from inside the app leaves the protected screens', async () => {
  const r = await open('ready', '/settings');
  await shows('settings', r, '/settings');

  await act(async () => mockSetStatus('signedOut'));
  await shows('welcome', r, '/welcome');
  expect(screen.queryByText('settings')).toBeNull();
});

it('finishing the profile moves straight into the app', async () => {
  const r = await open('needsProfile');
  await shows('complete-profile', r, '/complete-profile');

  await act(async () => mockSetStatus('ready'));
  await shows('workout', r, '/workout');
});
