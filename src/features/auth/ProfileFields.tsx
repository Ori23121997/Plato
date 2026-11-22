import { Control, Controller, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { View } from 'react-native';

import { DateField } from '../../components/DateField';
import { Chips, Field, T } from '../../components/ui';
import { tr } from '../../strings';
import { spacing } from '../../theme';
import type { Gender, Level } from '../../types/models';

const genderOptions = (Object.keys(tr.gender) as Gender[]).map((k) => ({ key: k, label: tr.gender[k] }));

type Base = {
  full_name: string;
  username: string;
  birth_date: string;
  gender: Gender | null;
  weight_kg: number | null;
  height_cm: number | null;
  level: Level | null;
};

/** Required + optional profile fields, used by sign-up, complete-profile and edit-profile. Weight, height and level are asked after sign-up (app/onboarding). */
export function ProfileFields<F extends FieldValues & Base>({
  control,
  errors,
}: {
  control: Control<F>;
  errors: FieldErrors<F>;
}) {
  const err = (k: keyof Base) => errors[k]?.message as string | undefined;
  const n = (k: keyof Base) => k as Path<F>;
  const optional = (label: string) => `${label} (${tr.common.optional})`;

  return (
    <View style={{ gap: spacing.lg }}>
      <Controller
        control={control}
        name={n('full_name')}
        render={({ field }) => (
          <Field label={tr.auth.fullName} value={field.value} onChangeText={field.onChange} error={err('full_name')} autoComplete="name" />
        )}
      />
      <Controller
        control={control}
        name={n('username')}
        render={({ field }) => (
          <Field
            label={tr.auth.username}
            value={field.value}
            onChangeText={field.onChange}
            error={err('username')}
            autoCapitalize="none"
            autoCorrect={false}
            ltr
            hint={tr.auth.errors.usernameFormat}
          />
        )}
      />
      <Controller
        control={control}
        name={n('birth_date')}
        render={({ field }) => (
          <DateField label={tr.auth.birthDate} value={field.value || null} onChange={field.onChange} error={err('birth_date')} />
        )}
      />
      <View style={{ gap: spacing.xs }}>
        <T variant="bodyBold">{optional(tr.auth.gender)}</T>
        <Controller
          control={control}
          name={n('gender')}
          render={({ field }) => <Chips options={genderOptions} value={field.value} onChange={field.onChange} allowNone />}
        />
      </View>
    </View>
  );
}
