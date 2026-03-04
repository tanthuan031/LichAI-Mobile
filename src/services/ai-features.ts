import api from './api';
import { AIBriefing } from '@types';

const aiFeaturesService = {
  getDailyBriefing: (deviceId?: string) => {
    return api.get<AIBriefing>('/ai/briefing', {
      params: deviceId ? { device_id: deviceId } : undefined,
    });
  },

  chatWithFortuneTeller: (message: string, deviceId?: string) => {
    return api.post<any>('/ai/chat', {
      message,
      device_id: deviceId ?? undefined,
    });
  },

  snapTarot: (imageUri: string) => {
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'tarot_snap.jpg',
    } as any);

    return api.post<any>('/ai/snap', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default aiFeaturesService;
export { aiFeaturesService };
