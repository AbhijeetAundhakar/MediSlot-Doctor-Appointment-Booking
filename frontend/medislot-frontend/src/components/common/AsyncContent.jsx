import ErrorAlert from './ErrorAlert';
import Loader from './Loader';

// Shows the loading, error or empty state of a useFetch request, and the children once there is data.
export default function AsyncContent({ request, isEmpty, empty, children }) {
  if (request.loading) return <Loader />;
  if (request.error) return <ErrorAlert message={request.error} onRetry={request.reload} />;
  return isEmpty ? empty : children;
}
