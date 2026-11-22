import { SettingsGroup, SettingsRow } from '@/src/components/SettingsList';
import { Screen } from '@/src/components/ui';
import { Lang, lang, setLanguage, tr } from '@/src/strings';

// Each language is written in itself, so people can find theirs whatever the app is showing now.
const options: { key: Lang; label: string }[] = [
  { key: 'he', label: 'עברית' },
  { key: 'en', label: 'English' },
];

export default function LanguageSetting() {
  return (
    <Screen edges={[]}>
      <SettingsGroup footer={tr.menu.languageHint}>
        {options.map((o) => (
          <SettingsRow key={o.key} label={o.label} selected={o.key === lang} onPress={() => void setLanguage(o.key)} />
        ))}
      </SettingsGroup>
    </Screen>
  );
}
