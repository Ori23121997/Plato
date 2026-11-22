import { SymbolView, SymbolViewProps } from 'expo-symbols';

import { isRTL } from '../strings';
import { colors } from '../theme';

/** Every icon the app uses, in one place (SF Symbol on iOS, Material Symbol elsewhere). */
const icons = {
  up: { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' },
  down: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  more: { ios: 'ellipsis', android: 'more_horiz', web: 'more_horiz' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  note: { ios: 'note.text', android: 'sticky_note_2', web: 'sticky_note_2' },
  pin: { ios: 'pin.fill', android: 'push_pin', web: 'push_pin' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  sync: { ios: 'arrow.triangle.2.circlepath', android: 'sync', web: 'sync' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  share: { ios: 'square.and.arrow.up', android: 'ios_share', web: 'ios_share' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  // "Forward" points left in Hebrew (RTL) and right in English.
  forward: isRTL
    ? { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }
    : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof icons;

export function Icon({ name, size = 18, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  return <SymbolView name={icons[name]} tintColor={color} size={size} />;
}
