import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Icon } from '@/src/components/Icon';
import { SyncProblem } from '@/src/components/SyncProblem';
import { Button, Card, Empty, IconButton, Screen, styles, T } from '@/src/components/ui';
import { clone, newId } from '@/src/lib/id';
import { useData } from '@/src/stores/data';
import { he } from '@/src/strings/he';
import { colors, spacing } from '@/src/theme';
import type { Program } from '@/src/types/models';

// room under the list for the delete bar, which also clears the raised workout button of the tab bar
const BAR_PAD_BOTTOM = spacing.lg + 28;
const BAR_SPACE = 52 + spacing.lg + BAR_PAD_BOTTOM;

export default function Programs() {
  const programs = useData((s) => s.programs);
  const exercises = useData((s) => s.exercises);
  const { deleteProgram, saveProgram } = useData.getState();
  const nameOf = (id: string) => exercises.find((e) => e.id === id)?.name_he ?? '';

  // select mode: tap cards to pick several programs, then delete them together
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const selectMode = selecting && programs.length > 0;
  // only programs that still exist (one may be deleted by a sync meanwhile)
  const picked = programs.filter((p) => selectedIds.has(p.id));
  const allPicked = picked.length === programs.length;

  const exitSelect = () => {
    setSelecting(false);
    setSelectedIds(new Set());
  };
  const toggle = (id: string) =>
    setSelectedIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const deletePicked = () =>
    Alert.alert(he.programs.confirmDeleteMany(picked.length), picked.map((p) => p.nickname).join('\n'), [
      { text: he.common.cancel, style: 'cancel' },
      {
        text: he.common.delete,
        style: 'destructive',
        onPress: () => {
          picked.forEach((p) => deleteProgram(p.id));
          exitSelect();
        },
      },
    ]);

  const duplicate = (p: Program) =>
    saveProgram({
      ...clone(p),
      id: newId(),
      nickname: `${p.nickname} ${he.common.copySuffix}`,
      exercises: p.exercises.map((e) => ({ ...clone(e), id: newId() })),
    });

  const onLongPress = (p: Program) =>
    Alert.alert(p.nickname, undefined, [
      { text: he.programs.duplicate, onPress: () => duplicate(p) },
      {
        text: he.common.delete,
        style: 'destructive',
        onPress: () =>
          Alert.alert(he.common.confirmDelete, p.nickname, [
            { text: he.common.cancel, style: 'cancel' },
            { text: he.common.delete, style: 'destructive', onPress: () => deleteProgram(p.id) },
          ]),
      },
      { text: he.common.cancel, style: 'cancel' },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Screen>
        <View style={[styles.row, { justifyContent: 'space-between', flexWrap: 'wrap' }]}>
          <T variant="title" style={{ flexShrink: 1 }}>
            {he.programs.title}
          </T>
          {selectMode ? (
            <Button small variant="secondary" title={he.common.cancel} onPress={exitSelect} />
          ) : (
            <View style={styles.row}>
              {programs.length > 1 ? <Button small variant="ghost" title={he.programs.select} onPress={() => setSelecting(true)} /> : null}
              <Button small title={`+ ${he.programs.new}`} onPress={() => router.push('/program/new')} />
            </View>
          )}
        </View>
        <SyncProblem />

        {selectMode ? (
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <T muted style={{ flexShrink: 1 }}>
              {he.programs.selectedCount(picked.length)}
            </T>
            <Button
              small
              variant="ghost"
              title={allPicked ? he.programs.clearSelection : he.programs.selectAll}
              onPress={() => setSelectedIds(allPicked ? new Set() : new Set(programs.map((p) => p.id)))}
            />
          </View>
        ) : null}

        {programs.length === 0 ? (
          <Empty text={he.programs.empty}>
            <Button variant="secondary" title={he.plans.browse} onPress={() => router.navigate('/plans')} />
          </Empty>
        ) : (
          programs.map((p) => {
            const on = selectedIds.has(p.id);
            return (
              <Card
                key={p.id}
                accessibilityLabel={selectMode ? p.nickname : undefined}
                selected={selectMode ? on : undefined}
                onPress={() => (selectMode ? toggle(p.id) : router.push(`/program/${p.id}`))}
                style={selectMode && on ? { borderColor: colors.primary, borderWidth: 2 } : undefined}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  {selectMode ? (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        borderWidth: 2,
                        borderColor: on ? colors.primary : colors.textMuted,
                        backgroundColor: on ? colors.primary : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      {on ? <Icon name="check" size={14} color={colors.onPrimary} /> : null}
                    </View>
                  ) : null}
                  <T variant="h2" style={{ flex: 1 }}>
                    {p.nickname}
                  </T>
                  {selectMode ? null : (
                    <IconButton icon="more" label={`${he.a11y.moreActions}: ${p.nickname}`} color={colors.primaryText} onPress={() => onLongPress(p)} />
                  )}
                </View>
                <T muted>
                  {he.count.exercises(p.exercises.length)} · {he.count.sets(p.exercises.reduce((n, e) => n + e.sets, 0))}
                </T>
                <T variant="small" muted>
                  {p.exercises.slice(0, 4).map((e) => nameOf(e.exercise_id)).join(' · ')}
                  {p.exercises.length > 4 ? ' …' : ''}
                </T>
              </Card>
            );
          })
        )}
        <View style={{ height: selectMode ? BAR_SPACE : spacing.xl }} />
      </Screen>

      {selectMode ? (
        <View
          style={{
            position: 'absolute',
            start: 0,
            end: 0,
            bottom: 0,
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: BAR_PAD_BOTTOM,
            backgroundColor: colors.surface,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: colors.border,
          }}>
          <Button variant="destructive" icon="trash" title={he.programs.deleteSelected(picked.length)} disabled={!picked.length} onPress={deletePicked} />
        </View>
      ) : null}
    </View>
  );
}
