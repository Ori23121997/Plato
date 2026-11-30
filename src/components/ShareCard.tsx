import { type ComponentRef, type Ref } from 'react';
import { Image, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { formatDuration, workoutDistance, workoutVolume } from '../lib/stats';
import { formatClock } from '../lib/units';
import type { ExerciseHighlight, RouteStop, WorkoutRecord } from '../lib/records';
import { useUnits } from '../lib/useUnits';
import { he } from '../strings/he';
import { colors } from '../theme';
import type { Workout } from '../types/models';
import { PlatoLogo } from './PlatoLogo';
import { shareBackgroundSvg } from './shareBackgroundSvg';

export type ShareShape = 'story' | 'square';
export type ShareLayout = 'center' | 'column' | 'route';
export const SHARE_LAYOUTS: ShareLayout[] = ['center', 'column', 'route'];

/** The card is designed 360 wide; everything is multiplied by width / 360, so preview and image match. */
export const SHARE_DESIGN_WIDTH = 360;
export const shareHeight = (shape: ShareShape, width: number) => (shape === 'story' ? (width * 16) / 9 : width);

export interface ShareShow {
  time: boolean;
  sets: boolean;
  records: boolean;
  volume: boolean;
}

/** Route stops a card has room for, with the exercise line under each. More stops drop the lines, then cut to "+N". */
export const routeFit = (shape: ShareShape) => (shape === 'story' ? { detailed: 6, max: 8 } : { detailed: 3, max: 4 });

// the plate colors, one per route stop
const STOP_COLORS = [colors.primary, colors.record, colors.success, colors.danger];

export interface ShareCardProps {
  workout: Workout;
  records: WorkoutRecord[];
  route: RouteStop[];
  layout: ShareLayout;
  shape: ShareShape;
  background: string;
  photoUri: string | null;
  show: ShareShow;
  /** width in points */
  width: number;
  /** the view the image is captured from */
  ref?: Ref<ComponentRef<typeof View>>;
}

interface Stat {
  label: string;
  value: string;
  record?: boolean;
}

/**
 * The shared workout image, Strava style: the photo (or a drawn background) with white text straight on it,
 * no boxes, and the Plato logo. Three layouts: stats stacked in the center, a column at the side, or the
 * workout's route through the muscle groups.
 */
export function ShareCard({ workout: w, records, route, layout, shape, background, photoUri, show, width, ref }: ShareCardProps) {
  const u = useUnits();
  const s = width / SHARE_DESIGN_WIDTH;
  const height = shareHeight(shape, width);
  const square = shape === 'square';

  // white text with a soft shadow, so it reads on any photo without a dark band
  const txt = (size: number, weight: TextStyle['fontWeight'] = '700', color: string = '#FFFFFF'): TextStyle => ({
    fontSize: size * s,
    lineHeight: size * s * 1.2,
    fontWeight: weight,
    color,
    textAlign: 'left', // start, under RTL
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowOffset: { width: 0, height: 1 * s },
    textShadowRadius: 5 * s,
    fontVariant: ['tabular-nums'],
  });

  const recordValue = (r: WorkoutRecord) =>
    r.kind === 'distance'
      ? u.dText(r.distance_m ?? 0)
      : r.kind === 'duration'
        ? formatClock(r.duration_sec ?? 0)
        : r.kind === 'reps' || !r.weight_kg
          ? `${r.weight_kg ? `${u.wText(r.weight_kg)} · ` : ''}${he.share.reps(r.reps ?? 0)}`
          : u.wText(r.weight_kg);

  const exerciseValue = (h: ExerciseHighlight) =>
    h.cardio
      ? h.distance_m
        ? u.dText(h.distance_m)
        : formatClock(h.duration_sec)
      : h.weight_kg
        ? u.wText(h.weight_kg)
        : he.share.reps(h.reps);

  const done = w.sets.filter((x) => x.completed).length;
  const volume = workoutVolume(w);
  const distance = workoutDistance(w);
  const shownRecords = show.records ? records.slice(0, square ? 1 : 2) : [];

  const stats: Stat[] = [
    show.time ? { label: he.share.duration, value: formatDuration(w.duration_sec) } : null,
    show.time && distance > 0 ? { label: he.share.distance, value: u.dText(distance) } : null,
    show.sets ? { label: he.share.sets, value: String(done) } : null,
    show.volume && volume > 0 ? { label: he.share.volume, value: u.wText(Math.round(volume)) } : null,
  ].filter((x): x is Stat => x != null);
  const recordStats: Stat[] = shownRecords.map((r) => ({ label: `${he.share.record} · ${r.exerciseName}`, value: recordValue(r), record: true }));

  const logo = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 * s }}>
      <PlatoLogo size={(square ? 22 : 28) * s} />
      <Text allowFontScaling={false} style={[txt(square ? 13 : 16, '900'), { letterSpacing: 3 * s }]}>
        PLATO
      </Text>
    </View>
  );

  const statBlock = (x: Stat, big: number, small: number, center = false) => (
    <View key={x.label} style={{ alignItems: center ? 'center' : 'flex-start' }}>
      <Text allowFontScaling={false} numberOfLines={1} style={[txt(small, '600'), center && { textAlign: 'center' }]}>
        {x.label}
      </Text>
      <Text allowFontScaling={false} numberOfLines={1} style={[txt(big, '800', x.record ? colors.record : '#FFFFFF'), center && { textAlign: 'center' }]}>
        {x.value}
      </Text>
    </View>
  );

  const pad = (square ? 20 : 26) * s;
  let content;

  if (layout === 'center') {
    const items = [...stats, ...recordStats].slice(0, square ? 3 : 5);
    content = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: (square ? 8 : 16) * s }}>
        <Text allowFontScaling={false} numberOfLines={1} style={[txt(square ? 13 : 16, '700'), { textAlign: 'center' }]}>
          {w.program_name_snapshot}
        </Text>
        {items.map((x) => statBlock(x, square ? 24 : 34, square ? 10 : 12, true))}
        <View style={{ marginTop: 4 * s }}>{logo}</View>
      </View>
    );
  } else if (layout === 'column') {
    const items: Stat[] = [{ label: he.share.workout, value: w.program_name_snapshot }, ...stats, ...recordStats].slice(0, square ? 4 : 7);
    content = (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: (square ? 6 : 11) * s }}>
        <View style={{ marginBottom: 2 * s }}>{logo}</View>
        {items.map((x) => statBlock(x, square ? 18 : 23, square ? 9.5 : 11))}
      </View>
    );
  } else {
    const fit = routeFit(shape);
    const cut = route.length > fit.max;
    const stops = cut ? route.slice(0, fit.max - 1) : route;
    const detailed = stops.length <= fit.detailed;
    const dot = (square ? 12 : 15) * s;
    const link = (detailed ? (square ? 10 : 16) : square ? 6 : 10) * s;
    content = (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-start' }}>
        <View style={{ marginBottom: (square ? 10 : 18) * s }}>{logo}</View>
        {stops.map((st, i) => (
          <View key={i} style={{ alignItems: 'flex-start' }}>
            {i > 0 ? <View style={{ width: 2 * s, height: link, backgroundColor: '#FFFFFF', marginStart: dot / 2 - 1 * s, marginVertical: 2 * s }} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 * s }}>
              <View style={{ width: dot, height: dot, borderRadius: dot / 2, borderWidth: 2 * s, borderColor: '#FFFFFF', backgroundColor: STOP_COLORS[i % STOP_COLORS.length], marginTop: 3 * s }} />
              <View style={{ flexShrink: 1 }}>
                <Text allowFontScaling={false} numberOfLines={1} style={txt(square ? 14 : 18, '800')}>
                  {he.muscle[st.muscle]}
                </Text>
                {detailed ? (
                  <Text allowFontScaling={false} numberOfLines={1} style={txt(square ? 10 : 12, '600', st.record && show.records ? colors.record : '#FFFFFF')}>
                    {`${st.exercise.name} · ${exerciseValue(st.exercise)}${st.record && show.records ? ` · ${he.share.recordTag}` : ''}`}
                  </Text>
                ) : null}
              </View>
            </View>
          </View>
        ))}
        {cut ? (
          <Text allowFontScaling={false} style={[txt(square ? 11 : 13, '700'), { marginTop: 6 * s, marginStart: dot + 10 * s }]}>
            {he.share.more(route.length - stops.length)}
          </Text>
        ) : null}
        {stats.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: (square ? 14 : 20) * s, marginTop: (square ? 12 : 22) * s }}>
            {stats.map((x) => statBlock(x, square ? 17 : 22, square ? 9.5 : 11))}
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View ref={ref} collapsable={false} style={{ width, height, overflow: 'hidden', backgroundColor: colors.bg }}>
      {photoUri ? (
        <>
          <Image source={{ uri: photoUri }} resizeMode="cover" style={StyleSheet.absoluteFill} />
          {/* a light, even dim: keeps white text readable on bright photos without a visible band */}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.18)' }]} />
        </>
      ) : (
        <SvgXml xml={shareBackgroundSvg(background, SHARE_DESIGN_WIDTH, shareHeight(shape, SHARE_DESIGN_WIDTH))} width={width} height={height} style={StyleSheet.absoluteFill} />
      )}
      <View style={{ flex: 1, padding: pad }}>{content}</View>
    </View>
  );
}
