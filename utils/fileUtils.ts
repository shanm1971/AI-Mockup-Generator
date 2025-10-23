
/**
 * Converts a File object to a base64 string, stripping the data URL prefix.
 * @param file - The File object to convert.
 * @returns A promise that resolves with the raw base64 string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // The result is a data URL like "data:image/png;base64,iVBORw0KGgo..."
      // We need to strip the "data:[mime/type];base64," part.
      const base64String = result.split(',')[1];
      if (base64String) {
        resolve(base64String);
      } else {
        reject(new Error("Failed to extract base64 string from file."));
      }
    };
    reader.onerror = (error) => reject(error);
  });
};
