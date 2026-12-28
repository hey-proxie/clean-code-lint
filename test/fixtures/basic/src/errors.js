export function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error("The settings are not JSON");
  }
}
