import { settingsRepository } from '../repositories/settings.repository';
import { AppSettings } from '../types';

export class SettingsService {
  public getSettings(): AppSettings {
    return settingsRepository.getSettings();
  }

  public saveSettings(settings: Partial<AppSettings>): AppSettings {
    return settingsRepository.saveSettings(settings);
  }
}

export const settingsService = new SettingsService();

