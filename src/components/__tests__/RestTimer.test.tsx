import { act, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { useActiveWorkout } from '../../stores/activeWorkout';
import { RestTimer } from '../RestTimer';

// The countdown on screen. It is computed from the timer's absolute end time (`endsAt`), never by counting
// ticks, so it stays right after the phone sleeps, the app is in the background, or the app restarts.

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' },
}));

const START = new Date('2026-12-01T10:00:00Z').getTime();
const restFor = (endsInSec: number, total = 90) =>
  useActiveWorkout.setState({ rest: { endsAt: Date.now() + endsInSec * 1000, total, notificationId: null } });
const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers({ now: START }); // also controls Date.now
  useActiveWorkout.setState({ session: null, rest: null });
  (Haptics.notificationAsync as jest.Mock).mockClear();
});
afterEach(() => jest.useRealTimers());

it('shows nothing when no timer is running', async () => {
  await render(<RestTimer />);
  expect(screen.toJSON()).toBeNull();
});

it('counts down by the clock', async () => {
  restFor(90);
  await render(<RestTimer />);
  expect(screen.getByText('1:30')).toBeTruthy();
  await advance(1000);
  expect(screen.getByText('1:29')).toBeTruthy();
  await advance(29_000);
  expect(screen.getByText('1:00')).toBeTruthy();
});

it('after a jump in time (phone asleep, app in the background) shows the real time left', async () => {
  restFor(90);
  await render(<RestTimer />);
  // the clock moves 60 s while no interval ran (JS is paused in the background)
  jest.setSystemTime(Date.now() + 60_000);
  await advance(250); // the first tick after waking up
  expect(screen.getByText('0:30')).toBeTruthy();
});

it('a timer restored after the app restarts continues from its end time, not from the start', async () => {
  restFor(45, 90); // saved 45 s before the end of a 90 s rest
  await render(<RestTimer />);
  expect(screen.getByText('0:45')).toBeTruthy();
});

it('at zero: vibrates once, shows the done state, then closes itself 1.5 s later', async () => {
  restFor(2);
  await render(<RestTimer />);
  await advance(2000);
  expect(screen.queryByText(/^\d+:\d\d$/)).toBeNull(); // the numbers are replaced by the logo
  expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1);

  await advance(1000);
  expect(useActiveWorkout.getState().rest).not.toBeNull(); // still showing "done"
  await advance(600);
  expect(useActiveWorkout.getState().rest).toBeNull();
  expect(screen.toJSON()).toBeNull();
  expect(Haptics.notificationAsync).toHaveBeenCalledTimes(1); // never twice for the same timer
});

it('a timer that ran out while the app was closed shows as done right away, then closes', async () => {
  restFor(-60); // ended a minute ago
  await render(<RestTimer />);
  expect(screen.queryByText(/^\d+:\d\d$/)).toBeNull();
  await advance(1500);
  expect(useActiveWorkout.getState().rest).toBeNull();
});

it('a new timer started during the done state is not closed by the old one', async () => {
  restFor(1);
  await render(<RestTimer />);
  await advance(1000); // done; would close in 1.5 s
  await act(() => restFor(60)); // the user completed another set
  await advance(2000);
  expect(useActiveWorkout.getState().rest).not.toBeNull();
  expect(screen.getByText('0:58')).toBeTruthy();
});
