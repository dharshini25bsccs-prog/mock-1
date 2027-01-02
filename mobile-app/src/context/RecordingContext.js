import React, { createContext, useContext, useEffect, useReducer } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import { useAuth } from "./AuthContext";
import { SAMPLE_RECORDINGS } from "../data/sampleContent";

const RecordingContext = createContext(null);

function getStorageKey(userId) {
  return `@rhymetime_recordings_${userId}`;
}

function getRecordingsDir(userId) {
  return `${FileSystem.documentDirectory}rhymetime_${userId}/`;
}

function generateUniqueId() {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

async function copyAudioToLocalDocumentStorage(userId, recordingId, sourceUri) {
  if (!sourceUri || sourceUri.startsWith("sample://") || !FileSystem.documentDirectory) {
    return sourceUri;
  }

  try {
    const dir = getRecordingsDir(userId);
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }

    const destUri = `${dir}${recordingId}.m4a`;
    await FileSystem.copyAsync({ from: sourceUri, to: destUri });
    return destUri;
  } catch {
    return sourceUri;
  }
}

function recordingReducer(state, action) {
  switch (action.type) {
    case "SET_RECORDINGS":
      return action.payload;

    case "CLEAR_RECORDINGS":
      return [];

    case "ADD_RECORDING": {
      const incoming = action.payload;
      const isDuplicate = state.some(
        (item) =>
          item.id === incoming.id ||
          (item.mediaUri && item.mediaUri === incoming.mediaUri) ||
          (item.title.trim().toLowerCase() === incoming.title.trim().toLowerCase() &&
            item.recordedByRole.trim().toLowerCase() ===
              incoming.recordedByRole.trim().toLowerCase() &&
            item.duration === incoming.duration)
      );
      if (isDuplicate) return state;
      return [incoming, ...state];
    }

    case "UPDATE_RECORDING":
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, ...action.payload } : item
      );

    case "DELETE_RECORDING":
      return state.filter((item) => item.id !== action.payload);

    case "TOGGLE_FAVORITE":
      return state.map((item) =>
        item.id === action.payload
          ? { ...item, isFavorite: !item.isFavorite }
          : item
      );

    default:
      return state;
  }
}

export function RecordingProvider({ children }) {
  const { user } = useAuth();
  const [recordings, dispatch] = useReducer(recordingReducer, []);

  // Load only the logged-in caregiver's recordings; clear memory on logout
  useEffect(() => {
    if (!user?.id) {
      dispatch({ type: "CLEAR_RECORDINGS" });
      return;
    }

    const loadCaregiverRecordings = async () => {
      try {
        const key = getStorageKey(user.id);
        const raw = await AsyncStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            dispatch({ type: "SET_RECORDINGS", payload: parsed });
            return;
          }
        }
        // Seed initial sample recordings scoped to this caregiver
        const seeded = SAMPLE_RECORDINGS.map((item) => ({
          ...item,
          ownerId: user.id,
        }));
        dispatch({ type: "SET_RECORDINGS", payload: seeded });
        await AsyncStorage.setItem(key, JSON.stringify(seeded));
      } catch {
        dispatch({ type: "SET_RECORDINGS", payload: [] });
      }
    };

    loadCaregiverRecordings();
  }, [user?.id]);

  const persist = async (nextList) => {
    if (!user?.id) return;
    try {
      await AsyncStorage.setItem(getStorageKey(user.id), JSON.stringify(nextList));
    } catch {
      // Non-blocking in prototype
    }
  };

  const addRecording = async (recordingInput) => {
    if (!user?.id) {
      return { ok: false, error: "Please log in to save recordings." };
    }

    const id = recordingInput.id || generateUniqueId();
    const localUri = await copyAudioToLocalDocumentStorage(
      user.id,
      id,
      recordingInput.mediaUri
    );

    const newRecording = {
      ...recordingInput,
      id,
      ownerId: user.id,
      mediaUri: localUri,
      createdAt: recordingInput.createdAt || new Date().toISOString(),
      isFavorite: Boolean(recordingInput.isFavorite),
    };

    const isDuplicate = recordings.some(
      (item) =>
        item.id === newRecording.id ||
        (item.mediaUri && item.mediaUri === newRecording.mediaUri) ||
        (item.title.trim().toLowerCase() === newRecording.title.trim().toLowerCase() &&
          item.recordedByRole.trim().toLowerCase() ===
            newRecording.recordedByRole.trim().toLowerCase() &&
          item.duration === newRecording.duration)
    );

    if (isDuplicate) {
      return {
        ok: false,
        error: "This recording has already been saved to your library.",
      };
    }

    dispatch({ type: "ADD_RECORDING", payload: newRecording });
    await persist([newRecording, ...recordings]);
    return { ok: true, recording: newRecording };
  };

  const updateRecording = async (updates) => {
    if (!user?.id || !updates?.id) {
      return { ok: false, error: "Recording ID is required." };
    }
    dispatch({ type: "UPDATE_RECORDING", payload: updates });
    const nextList = recordings.map((item) =>
      item.id === updates.id ? { ...item, ...updates } : item
    );
    await persist(nextList);
    return { ok: true };
  };

  const deleteRecording = async (id) => {
    if (!user?.id) return { ok: false, error: "Not logged in." };
    const target = recordings.find((item) => item.id === id);
    if (target?.mediaUri && target.mediaUri.startsWith("file://")) {
      FileSystem.deleteAsync(target.mediaUri, { idempotent: true }).catch(() => {});
    }
    dispatch({ type: "DELETE_RECORDING", payload: id });
    const nextList = recordings.filter((item) => item.id !== id);
    await persist(nextList);
    return { ok: true };
  };

  const toggleFavorite = async (id) => {
    if (!user?.id || !id) return { ok: false, error: "Recording ID is required." };
    dispatch({ type: "TOGGLE_FAVORITE", payload: id });
    const nextList = recordings.map((item) =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    await persist(nextList);
    return { ok: true };
  };

  return (
    <RecordingContext.Provider
      value={{
        recordings,
        dispatch,
        addRecording,
        updateRecording,
        deleteRecording,
        toggleFavorite,
      }}
    >
      {children}
    </RecordingContext.Provider>
  );
}

export function useRecordings() {
  const ctx = useContext(RecordingContext);
  if (!ctx) {
    throw new Error("useRecordings must be used inside a RecordingProvider");
  }
  return ctx;
}
