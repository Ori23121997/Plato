import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { FailedOp, useData } from '../../stores/data';
import { he } from '../../strings/he';
import { SyncProblem } from '../SyncProblem';

const op = (id: string, ref: string): FailedOp => ({ id, ref, kind: 'delete', table: 'workouts', column: 'id', value: 'w', error: 'e' });
const sync = jest.fn(async () => {});
const discardFailed = jest.fn();

beforeEach(() => {
  useData.getState().reset();
  useData.setState({ sync, discardFailed });
  sync.mockClear();
  discardFailed.mockClear();
});
afterEach(() => jest.restoreAllMocks());

it('is hidden when every change reached the server', async () => {
  await render(<SyncProblem />);
  expect(screen.queryByText(he.syncProblem.body)).toBeNull();
});

it('counts items, not individual server requests', async () => {
  useData.setState({ failed: [op('1', 'program:p1'), op('2', 'program:p1'), op('3', 'profile')] });
  await render(<SyncProblem />);
  expect(screen.getByText(`⚠️ ${he.syncProblem.title} (2)`)).toBeTruthy();
});

it('retry starts a sync; discard asks first, then gives up on the changes', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  useData.setState({ failed: [op('1', 'workout:w1')] });
  await render(<SyncProblem />);

  fireEvent.press(screen.getByText(he.syncProblem.retry));
  expect(sync).toHaveBeenCalledTimes(1);

  fireEvent.press(screen.getByText(he.syncProblem.discard));
  expect(discardFailed).not.toHaveBeenCalled(); // only after confirming
  const buttons = alert.mock.calls[0][2]!;
  buttons.find((b) => b.style === 'destructive')!.onPress!();
  expect(discardFailed).toHaveBeenCalledTimes(1);
});
