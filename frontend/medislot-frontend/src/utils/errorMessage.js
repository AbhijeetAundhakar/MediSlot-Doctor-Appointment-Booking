export const getErrorMessage = (err) => {
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.';
  return err.response.data?.message || 'Something went wrong. Please try again.';
};
export const getFieldErrors = (err) => err.response?.data?.fieldErrors || {};

// Shows the backend's per-field errors under the inputs, or one message above the form when there are none.
export const showServerErrors = (err, { setFieldErrors, setFormError }) => {
  const fieldErrors = getFieldErrors(err);
  if (Object.keys(fieldErrors).length) {
    setFieldErrors(fieldErrors);
  } else {
    setFormError(getErrorMessage(err));
  }
};
