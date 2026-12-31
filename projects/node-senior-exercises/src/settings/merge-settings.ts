import { z } from 'zod';

const Theme = z.strictObject({ color: z.enum(['light', 'dark']), fontSize: z.int().min(10).max(40) });

/** What a cafe may change on its screens. An unknown key is an error. */
export const SettingsChange = z.strictObject({
  greeting: z.string().max(100).optional(),
  theme: Theme.partial().optional(),
});

export interface Settings {
  greeting: string;
  theme: z.infer<typeof Theme>;
}

/** @throws ZodError when the change has an unknown key or a wrong value */
export function changeSettings(current: Settings, json: string): Settings {
  const { greeting = current.greeting, theme } = SettingsChange.parse(JSON.parse(json));
  return { greeting, theme: { ...current.theme, ...theme } };
}
