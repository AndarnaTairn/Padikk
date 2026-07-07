import type { JourneyState } from "../types";

const STORAGE_KEY = "padikk_journey_state";

/**
 * Saves the current journey state to persistent storage.
 * Encapsulated so it can easily swap from localStorage to window.storage or cloud DB.
 */
export const saveJourney = (state: JourneyState): void => {
  try {
    const data = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, data);
  } catch (error) {
    console.error("Padikk Storage: Failed to save journey state:", error);
  }
};

/**
 * Loads the saved journey state from storage.
 * Returns null if no journey has been initialized yet.
 */
export const loadJourney = (): JourneyState | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data) as JourneyState;
  } catch (error) {
    console.error("Padikk Storage: Failed to load journey state:", error);
    return null;
  }
};

/**
 * Clears all journey data from storage (Reset functionality).
 */
export const clearJourney = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Padikk Storage: Failed to clear journey state:", error);
  }
};
