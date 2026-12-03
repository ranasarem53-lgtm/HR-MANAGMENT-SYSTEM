import { useState, useCallback, useEffect } from 'react';

import type { HRSettings } from './settings.types';

import {
getHRSettings,
saveHRSettings,
resetHRSettings,
} from './settings.storage';

export function useHRSettings() {
const [settings, setSettings] = useState<HRSettings>(
() => getHRSettings(),
);

const [saveError, setSaveError] = useState('');

useEffect(() => {
document.documentElement.setAttribute(
'data-theme',
settings.theme,
);
}, [settings.theme]);

const updateSettings = useCallback(
<K extends keyof HRSettings>(
key: K,
value: HRSettings[K],
) => {
setSettings((previous) => ({
...previous,
[key]: value,
}));

  setSaveError('');
},
[],

);

const save = useCallback((): boolean => {
const success = saveHRSettings(settings);

setSaveError(
  success ? '' : 'Unable to save settings. Please try again.',
);

return success;

}, [settings]);

const reset = useCallback((): boolean => {
const success = resetHRSettings();

if (!success) {
  setSaveError('Unable to reset settings. Please try again.');
  return false;
}

const defaultSettings = getHRSettings();

setSettings(defaultSettings);
setSaveError('');

document.documentElement.setAttribute(
  'data-theme',
  defaultSettings.theme,
);

return true;

}, []);

return {
settings,
updateSettings,
save,
reset,
saveError,
};
}