import React, { createContext, useContext, useEffect, useReducer } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SAMPLE_RECORDINGS } from "../data/sampleContent";

const STORAGE_KEY = "@rhymetime_recordings_store";

const RecordingContext = createContext(null);

function generateUniqueId() {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function recordingReducer(state, action) {
  switch (action.type) {
    case "SET_RECORDINGS":
      return action.payload;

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
      if (isDuplicate) {
        return state;
      }
      return [incoming, ...state];
    }

    case "UPDATE_RECORDING":
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, ...action.payload } : item
      );

    case "DELETE_RECORDING":
      return state.filter((item) => item.id !== action.payload);

    default:
      return state;
  }
}

export function RecordingProvider({ children }) {
  const [recordings, dispatch] = useReducer(recordingReducer, SAMPLE_RECORDINGS);

  useEffect(() => {
    const loadRecordings = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            dispatch({ type: "SET_RECORDINGS", payload: parsed });
          }
        }
      } catch {
        // Fallback to SAMPLE_RECORDINGS
      }
    };
    loadRecordings();
  }, []);

  const persist = async (nextList) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Non-blocking in prototype
    }
  };

  const addRecording = async (recordingInput) => {
    const newRecording = {
      ...recordingInput,
      id: recordingInput.id || generateUniqueId(),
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
    if (!updates?.id) return { ok: false, error: "Recording ID is required." };
    dispatch({ type: "UPDATE_RECORDING", payload: updates });
    const nextList = recordings.map((item) =>
      item.id === updates.id ? { ...item, ...updates } : item
    );
    await persist(nextList);
    return { ok: true };
  };

  const deleteRecording = async (id) => {
    dispatch({ type: "DELETE_RECORDING", payload: id });
    const nextList = recordings.filter((item) => item.id !== id);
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
