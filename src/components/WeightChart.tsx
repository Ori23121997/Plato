import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { he } from '../strings/he';
import { colors, spacing } from '../theme';
import { Card, styles, T } from './ui';

const HEIGHT = 120;
const PAD = 8; // keeps the end dots and stroke inside the canvas

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });

/**
 * Line chart of weigh-ins, oldest on the left → newest on the right (charts read left-to-right
 * even in Hebrew, so the date row is pinned to LTR).
 */
export function WeightChart({ points, unit = he.common.kg }: { points: { value: number; date: string }[]; unit?: string }) {
  const [width, setWidth] = useState(0);
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const last = points.length - 1;

  // A brand-new member has one weigh-in: show it as a single dot in the middle, plus a hint.
  const single = last === 0;
  const x = (i: number) => PAD + (last ? i / last : 0.5) * (width - PAD * 2);
  const y = (v: number) => (single ? HEIGHT / 2 : PAD + (1 - (v - min) / span) * (HEIGHT - PAD * 2));
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');

  return (
    <Card>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T variant="small" muted>
          {he.profile.weightHistory}
        </T>
        <T variant="small" muted>
          {single ? max : `${min}–${max}`} {unit}
        </T>
      </View>

      <View style={{ height: HEIGHT }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {(single ? [min] : [min, max]).map((v) => (
              <Line key={v} x1={0} x2={width} y1={y(v)} y2={y(v)} stroke={colors.border} strokeWidth={1} strokeDasharray="4 4" />
            ))}
            <Path d={d} fill="none" stroke={colors.primaryText} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => (
              <Circle
                key={i}
                cx={x(i)}
                cy={y(p.value)}
                r={i === last ? 5 : 3}
                fill={i === last ? colors.primaryText : colors.bg}
                stroke={colors.primaryText}
                strokeWidth={i === last ? 0 : 1.5}
              />
            ))}
          </Svg>
        ) : null}
      </View>

      {single ? (
        <T variant="small" muted center>
          {shortDate(points[0].date)} · {he.profile.weightFirstPoint}
        </T>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', direction: 'ltr', marginTop: -spacing.xs }}>
          <T variant="small" muted>
            {shortDate(points[0].date)}
          </T>
          <T variant="small" muted>
            {shortDate(points[last].date)}
          </T>
        </View>
      )}
    </Card>
  );
}
