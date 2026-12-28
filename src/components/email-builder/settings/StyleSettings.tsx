import { SelectField } from '@/components/avara/SelectField';
import { TextArea } from '@/components/avara/TextArea';
import { FONTS } from '@/lib/email-builder/theme';
import type { FontKey } from '@/lib/email-builder/types';
import { useBuilder } from '../builder-context';
import { ColorField } from './ColorField';
import { PalettePicker } from './PalettePicker';
import { SettingsGroup } from './SettingsGroup';
import { SliderField } from './SliderField';

const FONT_OPTIONS = Object.entries(FONTS).map(([value, { label }]) => ({ value, label }));

/** The look of the whole email. */
export function StyleSettings() {
  const { doc: { theme, previewText }, patchTheme, setPreviewText } = useBuilder();
  return (
    <>
      <SettingsGroup title="Colours">
        <PalettePicker />
        <ColorField label="Buttons and links" value={theme.accent} onChange={(accent) => patchTheme({ accent })} />
        <ColorField label="Text" value={theme.text} onChange={(text) => patchTheme({ text })} />
        <ColorField label="Email" value={theme.surface} onChange={(surface) => patchTheme({ surface })} />
        <ColorField label="Behind the email" value={theme.background} onChange={(background) => patchTheme({ background })} />
      </SettingsGroup>
      <SettingsGroup title="Type and shape">
        <SelectField label="Font" value={theme.font} options={FONT_OPTIONS} onValueChange={(font) => patchTheme({ font: font as FontKey })} />
        <SliderField label="Width" value={theme.width} min={480} max={720} step={10} onChange={(width) => patchTheme({ width })} />
        <SliderField label="Corners" value={theme.radius} min={0} max={32} onChange={(radius) => patchTheme({ radius })} />
      </SettingsGroup>
      <SettingsGroup title="In the inbox">
        <TextArea label="Preview text" rows={3} value={previewText} onChange={setPreviewText} placeholder="A short line that makes people open it" note="Shown after the subject." />
      </SettingsGroup>
    </>
  );
}
