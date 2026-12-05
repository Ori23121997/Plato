import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import AccountSettings from '../../../../app/settings/account';
import { useData } from '../../../stores/data';
import { he } from '../../../strings/he';
import * as api from '../api';

// Signing out deletes the phone's copy of the data. Changes that haven't reached the server yet (no
// connection, or rejected) would be lost with it, so the app first tries to send them and asks if any remain.

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);
jest.mock('../../../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { signOut: jest.fn(async () => ({ error: null })) } },
}));
jest.mock('../AuthProvider', () => ({ useAuth: () => ({ session: { user: { email: 'test@example.com' } } }) }));

type Op = ReturnType<typeof useData.getState>['outbox'][number];
const op = (id: string, ref: string): Op => ({ id, ref, kind: 'delete', table: 'workouts', column: 'id', value: 'x' });

/** A sync that sends nothing: as if the phone were offline. */
const offlineSync = jest.fn(async () => {});

beforeEach(() => {
  useData.getState().reset();
  useData.setState({ userId: 'u1', sync: offlineSync });
  offlineSync.mockClear();
});
afterEach(() => jest.restoreAllMocks());

describe('unsyncedItemsAfterSync', () => {
  it('tries to send first, and counts nothing when all reached the server', async () => {
    expect(await api.unsyncedItemsAfterSync()).toBe(0);
    expect(offlineSync).toHaveBeenCalledTimes(1);
  });

  it('counts items, not requests: queued and rejected changes both count', async () => {
    useData.setState({
      outbox: [op('1', 'workout:w1'), op('2', 'workout:w1'), op('3', 'program:p1')],
      failed: [{ ...op('4', 'profile'), error: 'rejected' }],
    });
    expect(await api.unsyncedItemsAfterSync()).toBe(3); // w1, p1 and the profile
  });

  it('counts only what is still waiting after the sync', async () => {
    useData.setState({ outbox: [op('1', 'workout:w1')] });
    useData.setState({ sync: async () => void useData.setState({ outbox: [] }) }); // back online: it was sent
    expect(await api.unsyncedItemsAfterSync()).toBe(0);
  });
});

describe('the sign-out row in account settings', () => {
  const signOut = () => jest.spyOn(api, 'signOut').mockResolvedValue();

  it('signs out straight away when nothing is waiting', async () => {
    const out = signOut();
    const alert = jest.spyOn(Alert, 'alert');
    await render(<AccountSettings />);
    await fireEvent.press(screen.getByText(he.auth.signOut));
    await waitFor(() => expect(out).toHaveBeenCalledTimes(1));
    expect(alert).not.toHaveBeenCalled();
  });

  it('with unsent changes, warns and does not sign out unless the user confirms', async () => {
    const out = signOut();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    useData.setState({ outbox: [op('1', 'workout:w1')] });
    await render(<AccountSettings />);

    await fireEvent.press(screen.getByText(he.auth.signOut));
    await waitFor(() => expect(alert).toHaveBeenCalledTimes(1));
    const [title, body, buttons] = alert.mock.calls[0];
    expect(title).toBe(he.auth.signOutUnsyncedTitle);
    expect(body).toBe(he.auth.signOutUnsyncedBody(1));
    expect(out).not.toHaveBeenCalled(); // nothing deleted yet

    buttons!.find((b) => b.text === he.common.cancel)?.onPress?.();
    expect(out).not.toHaveBeenCalled();
    buttons!.find((b) => b.text === he.auth.signOutAnyway)!.onPress!();
    expect(out).toHaveBeenCalledTimes(1);
  });
});
