import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useData } from '../../../stores/data';
import type { Profile } from '../../../types/models';
import { AuthProvider, useAuth } from '../AuthProvider';

// ---------- fakes ----------
let mockSession: any = null;
let mockProfileResult: { data: any; error: any } = { data: null, error: null };
let mockAuthListener: ((event: string, s: any) => void) | null = null;
let mockNetListener: ((state: { isConnected: boolean }) => void) | null = null;
const mockProfileFetches: string[] = [];

jest.mock('../../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: mockSession } }),
      onAuthStateChange: (cb: any) => {
        mockAuthListener = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
    from: () => ({
      select: () => ({
        eq: (_col: string, id: string) => ({
          maybeSingle: async () => {
            mockProfileFetches.push(id);
            return mockProfileResult;
          },
        }),
      }),
    }),
  },
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: (cb: any) => {
    mockNetListener = cb;
    return () => {};
  },
}));

const session = (id: string) => ({ user: { id } });
const profile = (id: string): Profile => ({
  id,
  full_name: 'אורי',
  username: 'ori',
  birth_date: '2000-01-01',
  gender: null,
  height_cm: null,
  level: null,
  goal: null,
  avatar_url: null,
});

const sync = jest.fn(async () => {});
let appStateListener: ((s: string) => void) | null = null;

beforeEach(() => {
  mockSession = null;
  mockProfileResult = { data: null, error: null };
  mockAuthListener = null;
  mockNetListener = null;
  mockProfileFetches.length = 0;
  sync.mockClear();
  useData.getState().reset();
  useData.setState({ sync });
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_t, cb: any) => {
    appStateListener = cb;
    return { remove: () => {} } as any;
  });
});
afterEach(() => jest.restoreAllMocks());

const mount = () => renderHook(() => useAuth(), { wrapper: AuthProvider }); // async in RNTL 14
const statusIs = async (r: { result: { current: { status: string } } }, s: string) =>
  waitFor(() => expect(r.result.current.status).toBe(s));

it('no session: signed out', async () => {
  await statusIs(await mount(), 'signedOut');
});

it('cached profile for this user: ready right away (works offline), then syncs', async () => {
  useData.setState({ userId: 'u1', profile: profile('u1') });
  mockSession = session('u1');
  await statusIs(await mount(), 'ready');
  expect(mockProfileFetches).toEqual([]); // no network needed
  expect(sync).toHaveBeenCalled();
});

it('no cache, profile on the server: stores it and is ready', async () => {
  mockSession = session('u1');
  mockProfileResult = { data: profile('u1'), error: null };
  await statusIs(await mount(), 'ready');
  expect(useData.getState().profile?.id).toBe('u1');
  expect(sync).toHaveBeenCalled();
});

it('signed up but no profile row yet: needs profile', async () => {
  mockSession = session('u1');
  await statusIs(await mount(), 'needsProfile');
});

it('first launch offline: waits on the splash, then retries when the network is back', async () => {
  mockSession = session('u1');
  mockProfileResult = { data: null, error: { message: 'Network request failed' } };
  const r = await mount();
  await waitFor(() => expect(mockProfileFetches).toHaveLength(1));
  expect(r.result.current.status).toBe('loading');

  mockProfileResult = { data: profile('u1'), error: null };
  await act(async () => mockNetListener!({ isConnected: true }));
  await statusIs(r, 'ready');
});

it('a different user signing in never sees the previous user’s data', async () => {
  useData.setState({ userId: 'u1', profile: profile('u1'), workouts: [{ id: 'w-of-u1' } as any] });
  const r = await mount();
  await statusIs(r, 'signedOut');

  mockProfileResult = { data: profile('u2'), error: null };
  await act(async () => mockAuthListener!('SIGNED_IN', session('u2')));
  await statusIs(r, 'ready');
  expect(useData.getState().userId).toBe('u2');
  expect(useData.getState().workouts).toEqual([]);
  expect(useData.getState().profile?.id).toBe('u2');
});

it('signing out goes back to signed out; token refreshes are ignored', async () => {
  useData.setState({ userId: 'u1', profile: profile('u1') });
  mockSession = session('u1');
  const r = await mount();
  await statusIs(r, 'ready');

  await act(async () => mockAuthListener!('TOKEN_REFRESHED', session('u1')));
  expect(r.result.current.status).toBe('ready');

  await act(async () => mockAuthListener!('SIGNED_OUT', null));
  await statusIs(r, 'signedOut');
});

it('syncs when the app comes back to the foreground or back online', async () => {
  useData.setState({ userId: 'u1', profile: profile('u1') });
  mockSession = session('u1');
  const r = await mount();
  await statusIs(r, 'ready');
  await waitFor(() => expect(appStateListener).not.toBeNull());
  sync.mockClear();

  await act(async () => appStateListener!('background'));
  expect(sync).not.toHaveBeenCalled();
  await act(async () => appStateListener!('active'));
  expect(sync).toHaveBeenCalledTimes(1);

  await act(async () => mockNetListener!({ isConnected: false }));
  expect(sync).toHaveBeenCalledTimes(1);
  await act(async () => mockNetListener!({ isConnected: true }));
  expect(sync).toHaveBeenCalledTimes(2);
});
