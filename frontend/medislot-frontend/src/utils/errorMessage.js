export const getErrorMessage = (err) => {
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.';
  return err.response.data?.message || 'Something went wrong. Please try again.';
};
export const getFieldErrors = (err) => err.response?.data?.fieldErrors || {};
