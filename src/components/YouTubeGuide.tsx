import { useState } from 'react';
import { Linking, Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import YoutubePlayer from 'react-native-youtube-iframe';

import { youtubeId } from '../lib/stats';
import { he } from '../strings/he';
import { colors, radius, spacing } from '../theme';
import { Button, T } from './ui';

/**
 * "Watch guide" button. A direct video link plays inside the app; anything else
 * (e.g. a YouTube search link) opens in the YouTube app / browser.
 */
export function YouTubeGuide({ url, title, small = true }: { url: string | null | undefined; title?: string; small?: boolean }) {
  const [open, setOpen] = useState(false);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  if (!url) return null;
  const id = youtubeId(url);

  return (
    <>
      <Button
        small={small}
        variant="secondary"
        icon="play"
        title={he.programs.watchGuide}
        onPress={() => (id ? setOpen(true) : Linking.openURL(url))}
      />
      {id ? (
        <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }} onPress={() => setOpen(false)} />
          <View
            style={{
              backgroundColor: colors.surface,
              padding: spacing.lg,
              gap: spacing.md,
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              paddingBottom: insets.bottom + spacing.lg, // clear the home indicator
            }}>
            {title ? <T variant="h2">{title}</T> : null}
            <YoutubePlayer height={((width - spacing.lg * 2) * 9) / 16} videoId={id} play />
            <Button variant="ghost" title={he.common.done} onPress={() => setOpen(false)} />
          </View>
        </Modal>
      ) : null}
    </>
  );
}
