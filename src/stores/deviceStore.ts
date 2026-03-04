import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserEvent } from '@types';

const DEVICE_STORAGE_KEY = '@lichai/device_id';

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface DeviceState {
  deviceId: string | null;
  getOrCreateDeviceId: () => string;
  /** Sự kiện do user tạo (chỉ lưu trên thiết bị) */
  userEvents: UserEvent[];
  addUserEvent: (event: Omit<UserEvent, 'id' | 'createdAt'>) => UserEvent;
  removeUserEvent: (id: string) => void;
  updateUserEvent: (
    id: string,
    event: Partial<Omit<UserEvent, 'id' | 'createdAt'>>,
  ) => void;
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set, get) => ({
      deviceId: null,
      getOrCreateDeviceId: () => {
        let id = get().deviceId;
        if (!id) {
          id = generateUUID();
          set({ deviceId: id });
        }
        return id;
      },
      userEvents: [],
      addUserEvent: event => {
        const newEvent: UserEvent = {
          ...event,
          id: generateUUID(),
          createdAt: new Date().toISOString(),
        };
        set(state => ({
          userEvents: [newEvent, ...state.userEvents],
        }));
        return newEvent;
      },
      removeUserEvent: id => {
        set(state => ({
          userEvents: state.userEvents.filter(e => e.id !== id),
        }));
      },
      updateUserEvent: (id, patch) => {
        set(state => ({
          userEvents: state.userEvents.map(e =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        }));
      },
    }),
    {
      name: DEVICE_STORAGE_KEY, // Giữ tên cũ để không mất deviceId đã lưu
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        deviceId: state.deviceId,
        userEvents: state.userEvents ?? [],
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<
          Pick<DeviceState, 'deviceId' | 'userEvents'>
        > | null;
        if (!p || typeof p !== 'object') return current;
        return {
          ...current,
          ...p,
          userEvents: Array.isArray(p.userEvents)
            ? p.userEvents
            : current.userEvents,
        };
      },
    },
  ),
);
