import { type ComponentRef, type ReactNode, type Ref } from 'react';
import { Image, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { formatDate, formatDuration, workoutDistance, workoutVolume } from '../lib/stats';
import { formatClock } from '../lib/units';
import type { ExerciseHighlight, WorkoutRecord } from '../lib/records';
import { useUnits } from '../lib/useUnits';
import { he } from '../strings/he';
import { colors } from '../theme';
import type { Workout } from '../types/models';
import { PlatoLogo } from './PlatoLogo';
import { shareBackgroundSvg } from './shareBackgroundSvg';

export type ShareShape = 'story' | 'square';

/** The card is designed 360 wide; everything is multiplied by width / 360, so preview and image match. */
export const SHARE_DESIGN_WIDTH = 360;
export const shareHeight = (shape: ShareShape, width: number) => (shape === 'story' ? (width * 16) / 9 : width);

// darkens a user's photo so white text stays readable on any picture
const photoShade = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" preserveAspectRatio="none">
<defs><linearGradient id="share-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.45" stop-color="#000" stop-opacity="0.3"/><stop offset="1" stop-color="#000" stop-opacity="0.8"/></linearGradient></defs>
<rect width="10" height="10" fill="url(#share-shade)"/></svg>`;

export interface ShareCardProps {
  workout: Workout;
  records: WorkoutRecord[];
  highlights: ExerciseHighlight[];
  shape: ShareShape;
  background: string;
  photoUri: string | null;
  show: { stats: boolean; records: boolean; exercises: boolean };
  /** width in points */
  width: number;
  /** the view the image is captured from */
  ref?: Ref<ComponentRef<typeof View>>;
}

/** The shared workout image: background, workout name and date, chosen sections, Plato logo. */
export function ShareCard({ workout: w, records, highlights, shape, background, photoUri, show, width, ref }: ShareCardProps) {
  const u = useUnits();
  const s = width / SHARE_DESIGN_WIDTH;
  const height = shareHeight(shape, width);
  const square = shape === 'square';

  const txt = (size: number, weight: TextStyle['fontWeight'] = '400', color: string = colors.text): TextStyle => ({
    fontSize: size * s,
    fontWeight: weight,
    color,
    textAlign: 'left', // start, under RTL
  });

  const done = w.sets.filter((x) => x.completed).length;
  const volume = workoutVolume(w);
  const distance = workoutDistance(w);
  const stats = [
    { label: he.share.duration, value: formatDuration(w.duration_sec) },
    // units go in the label, so four numbers fit in one row on the square card
    volume > 0 ? { label: `${he.share.volume} (${u.wUnit})`, value: Math.round(u.w(volume)).toLocaleString('en-US') } : null,
    distance > 0 ? { label: `${he.share.distance} (${u.dUnit})`, value: String(u.d(distance)) } : null,
    { label: he.share.sets, value: String(done) },
  ].filter((x): x is { label: string; value: string } => x != null);

  const recordText = (r: WorkoutRecord) =>
    r.kind === 'distance'
      ? u.dText(r.distance_m ?? 0)
      : r.kind === 'duration'
        ? formatClock(r.duration_sec ?? 0)
        : r.weight_kg
          ? `${r.reps} × ${u.wText(r.weight_kg)}`
          : `${r.reps} ${he.programs.reps}`;

  const highlightText = (h: ExerciseHighlight) =>
    h.cardio
      ? [h.duration_sec ? formatClock(h.duration_sec) : null, h.distance_m ? u.dText(h.distance_m) : null].filter(Boolean).join(' · ')
      : h.weight_kg
        ? `${h.sets} × ${h.reps} · ${u.wText(h.weight_kg)}`
        : `${h.sets} × ${h.reps}`;

  const showRecords = show.records && records.length > 0;
  const maxRecords = square ? 2 : 3;
  const maxExercises = square ? (showRecords ? 2 : 3) : showRecords ? 4 : 6;
  const shownExercises = highlights.slice(0, maxExercises);
  const pad = (square ? 22 : 28) * s;
  const gap = (square ? 12 : 20) * s;

  return (
    <View ref={ref} collapsable={false} style={{ width, height, overflow: 'hidden', backgroundColor: colors.bg }}>
      {photoUri ? (
        <>
          <Image source={{ uri: photoUri }} resizeMode="cover" style={StyleSheet.absoluteFill} />
          <SvgXml xml={photoShade} width={width} height={height} style={StyleSheet.absoluteFill} />
        </>
      ) : (
        <SvgXml xml={shareBackgroundSvg(background, SHARE_DESIGN_WIDTH, shareHeight(shape, SHARE_DESIGN_WIDTH))} width={width} height={height} style={StyleSheet.absoluteFill} />
      )}

      <View style={{ flex: 1, padding: pad, paddingTop: pad * (square ? 1 : 2.2), gap }}>
        <View style={{ gap: 2 * s }}>
          <Text allowFontScaling={false} style={txt(square ? 12 : 14, '600', colors.textMuted)}>
            {formatDate(w.started_at)}
          </Text>
          <Text allowFontScaling={false} numberOfLines={2} style={txt(square ? 24 : 32, '900')}>
            {w.program_name_snapshot}
          </Text>
        </View>

        {/* the chosen sections, centered between the title and the logo */}
        <View style={{ flex: 1, justifyContent: 'center', gap, overflow: 'hidden' }}>
        {show.stats ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 * s }}>
            {stats.map((x) => (
              <View key={x.label} style={{ width: square ? `${100 / stats.length}%` : '50%', paddingEnd: 8 * s }}>
                <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={txt(square ? 20 : 30, '900')}>
                  {x.value}
                </Text>
                <Text allowFontScaling={false} numberOfLines={1} style={txt(square ? 11 : 13, '600', colors.textMuted)}>
                  {x.label}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {showRecords ? (
          <Section title={`🏆 ${records.length === 1 ? he.share.record : he.share.newRecords}`} titleStyle={txt(square ? 12 : 14, '800', colors.record)} gap={4 * s}>
            {records.slice(0, maxRecords).map((r) => (
              <Line key={r.exerciseName + r.kind} name={r.exerciseName} value={recordText(r)} nameStyle={txt(square ? 13 : 16, '700')} valueStyle={txt(square ? 13 : 16, '800', colors.record)} />
            ))}
          </Section>
        ) : null}

        {show.exercises && shownExercises.length ? (
          <Section title={he.share.exercises} titleStyle={txt(square ? 12 : 14, '800', colors.primaryText)} gap={4 * s}>
            {shownExercises.map((h, i) => (
              <Line key={h.name + i} name={h.name} value={highlightText(h)} nameStyle={txt(square ? 13 : 15, '600')} valueStyle={txt(square ? 13 : 15, '700', colors.textMuted)} />
            ))}
            {highlights.length > shownExercises.length ? (
              <Text allowFontScaling={false} style={txt(square ? 11 : 13, '600', colors.textMuted)}>
                {he.share.more(highlights.length - shownExercises.length)}
              </Text>
            ) : null}
          </Section>
        ) : null}

        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s }}>
          <PlatoLogo size={(square ? 30 : 40) * s} />
          <Text allowFontScaling={false} style={txt(square ? 18 : 22, '900')}>
            Plato
          </Text>
        </View>
      </View>
    </View>
  );
}

function Section({ title, titleStyle, gap, children }: { title: string; titleStyle: TextStyle; gap: number; children: ReactNode }) {
  return (
    <View style={{ gap }}>
      <Text allowFontScaling={false} style={titleStyle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Line({ name, value, nameStyle, valueStyle }: { name: string; value: string; nameStyle: TextStyle; valueStyle: TextStyle }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <Text allowFontScaling={false} numberOfLines={1} style={[nameStyle, { flexShrink: 1 }]}>
        {name}
      </Text>
      <Text allowFontScaling={false} numberOfLines={1} style={valueStyle}>
        {value}
      </Text>
    </View>
  );
}
