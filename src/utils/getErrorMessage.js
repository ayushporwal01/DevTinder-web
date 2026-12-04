/**
 * Extracts a clean, user-facing error message from an Axios or runtime error.
 */
export const getErrorMessage = (err, fallback = "Something went wrong!") => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim()) {
    return data.replace(/^ERROR:\s*/i, "").trim();
  }
  if (data && typeof data === "object" && data.message) {
    return String(data.message).replace(/^ERROR:\s*/i, "").trim();
  }
  return err?.message || fallback;
};
