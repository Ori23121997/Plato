import * as ImagePicker from 'expo-image-picker';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Share, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { SvgXml } from 'react-native-svg';

import { Icon } from '@/src/components/Icon';
import { SHARE_DESIGN_WIDTH, ShareCard, shareHeight, type ShareLayout, type ShareShape, type ShareShow } from '@/src/components/ShareCard';
import { SHARE_BACKGROUNDS, shareBackgroundSvg } from '@/src/components/shareBackgroundSvg';
import { Button, Screen, Segmented, styles, T, Toggle } from '@/src/components/ui';
import { workoutRecords, workoutRoute } from '@/src/lib/records';
import { workoutVolume } from '@/src/lib/stats';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, radius, spacing } from '@/src/theme';

const OUTPUT_WIDTH = 1080;
const THUMB = 56;

/** Share a workout as an image: pick shape, background (built-in or own photo) and what to show. */
export default function ShareWorkout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workouts = useData((s) => s.workouts);
  const w = workouts.find((x) => x.id === id);
  const exercises = useData((s) => s.exercises);
  const records = useMemo(() => (w ? workoutRecords(w, workouts) : []), [w, workouts]);
  const route = useMemo(() => {
    if (!w) return [];
    const muscle = new Map(exercises.map((e) => [e.id, e.muscle_group]));
    return workoutRoute(w, (id) => muscle.get(id), records);
  }, [w, exercises, records]);

  const [shape, setShape] = useState<ShareShape>('story');
  const [background, setBackground] = useState<string>(SHARE_BACKGROUNDS[0]);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [layout, setLayout] = useState<ShareLayout>('center');
  // total kg is off by default: time, sets and records say more about most workouts
  const [show, setShow] = useState<ShareShow>({ time: true, sets: true, records: true, volume: false });
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);
  const captureTarget = useRef<ComponentRef<typeof View>>(null);

  const { width: winW, height: winH } = useWindowDimensions();
  const avail = winW - spacing.lg * 2;
  // a story preview no taller than ~55% of the screen, so the options stay close
  const previewW = shape === 'story' ? Math.min(avail, (winH * 0.55 * 9) / 16) : Math.min(avail, winH * 0.45);

  if (!w) return null;

  const cardProps = { workout: w, records, route, layout, shape, background, photoUri, show };

  /** Renders the full-size hidden card to a PNG file and returns its uri. */
  const capture = async () => {
    const uri = await captureRef(captureTarget, {
      format: 'png',
      width: OUTPUT_WIDTH,
      height: shareHeight(shape, OUTPUT_WIDTH),
    });
    return uri.startsWith('file://') ? uri : `file://${uri}`;
  };

  const share = async () => {
    setBusy('share');
    try {
      await Share.share({ url: await capture() });
    } catch {
      Alert.alert(he.share.failed);
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    setBusy('save');
    try {
      const perm = await requestPermissionsAsync(true);
      if (!perm.granted) {
        Alert.alert(he.share.noPhotoAccess);
        return;
      }
      await Asset.create(await capture());
      Alert.alert(he.share.saved);
    } catch {
      Alert.alert(he.share.failed);
    } finally {
      setBusy(null);
    }
  };

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (!res.canceled && res.assets[0]) setPhotoUri(res.assets[0].uri);
  };

  const toggles = [
    { key: 'time', label: he.share.duration },
    { key: 'sets', label: he.share.sets },
    ...(records.length ? [{ key: 'records', label: he.share.records }] : []),
    ...(workoutVolume(w) > 0 ? [{ key: 'volume', label: he.share.volume }] : []),
  ] as { key: keyof ShareShow; label: string }[];

  const thumbH = shape === 'story' ? (THUMB * 16) / 9 : THUMB;
  const ring = (selected: boolean) => ({
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: selected ? colors.primary : 'transparent',
    padding: 2,
  });

  return (
    <Screen edges={['bottom']}>
      {/* the full-size card the image is made from, kept outside the visible area */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: -10000 }}>
        <ShareCard ref={captureTarget} {...cardProps} width={SHARE_DESIGN_WIDTH} />
      </View>

      <View style={{ alignSelf: 'center', borderRadius: radius.md, overflow: 'hidden' }}>
        <ShareCard {...cardProps} width={previewW} />
      </View>

      <Segmented
        options={[
          { key: 'center', label: he.share.layoutCenter },
          { key: 'column', label: he.share.layoutColumn },
          { key: 'route', label: he.share.layoutRoute },
        ]}
        value={layout}
        onChange={setLayout}
      />

      <Segmented
        options={[
          { key: 'story', label: he.share.story },
          { key: 'square', label: he.share.square },
        ]}
        value={shape}
        onChange={setShape}
      />

      <View style={{ gap: spacing.sm }}>
        <T variant="bodyBold">{he.share.background}</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, alignItems: 'center' }}>
          <Pressable accessibilityRole="button" accessibilityLabel={he.share.myPhoto} accessibilityState={{ selected: !!photoUri }} onPress={pickPhoto} style={ring(!!photoUri)}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={{ width: THUMB, height: thumbH, borderRadius: radius.sm - 4 }} />
            ) : (
              <View style={{ width: THUMB, height: thumbH, borderRadius: radius.sm - 4, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center', gap: 2, padding: 2 }}>
                <Icon name="share" size={16} color={colors.primaryText} />
                <T variant="small" center style={{ fontSize: 10, lineHeight: 12 }}>
                  {he.share.myPhoto}
                </T>
              </View>
            )}
          </Pressable>
          {SHARE_BACKGROUNDS.map((bg, i) => {
            const selected = !photoUri && background === bg;
            return (
              <Pressable
                key={bg}
                accessibilityRole="button"
                accessibilityLabel={he.share.backgroundA11y(i + 1)}
                accessibilityState={{ selected }}
                onPress={() => {
                  setPhotoUri(null);
                  setBackground(bg);
                }}
                style={ring(selected)}>
                <View style={{ width: THUMB, height: thumbH, borderRadius: radius.sm - 4, overflow: 'hidden' }}>
                  <SvgXml xml={shareBackgroundSvg(bg, SHARE_DESIGN_WIDTH, shareHeight(shape, SHARE_DESIGN_WIDTH))} width={THUMB} height={thumbH} />
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={{ gap: spacing.sm }}>
        <T variant="bodyBold">{he.share.show}</T>
        {toggles.map((t) => (
          <View key={t.key} style={[styles.row, { justifyContent: 'space-between' }]}>
            <T style={{ flexShrink: 1 }}>{t.label}</T>
            <Toggle value={show[t.key]} onChange={(v) => setShow((s) => ({ ...s, [t.key]: v }))} label={t.label} />
          </View>
        ))}
      </View>

      <Button title={he.share.share} icon="share" onPress={share} loading={busy === 'share'} disabled={!!busy} />
      <Button variant="secondary" title={he.share.saveToPhotos} onPress={save} loading={busy === 'save'} disabled={!!busy} />
    </Screen>
  );
}
