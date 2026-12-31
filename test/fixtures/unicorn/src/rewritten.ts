export function load(): void {
  try {
    loadSettings();
  } catch (error) {
    error.message = "Could not load the settings.";
    throw error;
  }
}
