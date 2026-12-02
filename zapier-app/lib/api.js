const API_PATH = '/surveyjs/v1';
const KEY_HEADER = 'X-SurveyJS-Key';

const SITE_URL_HELP =
  'Enter the address of your WordPress site that starts with https://, for example https://example.com. Copy it from SurveyJS Forms > Settings > Integrations in WordPress.';

const NOT_FOUND_HELP =
  'SurveyJS Forms was not found at this address. Check the site address, make sure the SurveyJS Forms plugin is active and up to date, and that no security plugin blocks the WordPress REST API.';

const normalizeSiteUrl = (value) => {
  let text = String(value || '').trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    text = `https://${text}`;
  }
  let url;
  try {
    url = new URL(text);
  } catch (error) {
    return null;
  }
  if (url.protocol !== 'https:' || !url.hostname.includes('.')) {
    return null;
  }
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
};

const apiUrl = (siteUrl, path, params = {}) => {
  const query = new URLSearchParams({ rest_route: `${API_PATH}${path}` });
  Object.entries(params).forEach(([key, value]) => query.append(key, String(value)));
  return `${siteUrl}/?${query.toString()}`;
};

const request = (z, bundle, { method = 'GET', path, params, body, skipThrowForStatus = false }) => {
  const siteUrl = normalizeSiteUrl(bundle.authData.site_url);
  if (!siteUrl) {
    throw new z.errors.Error(SITE_URL_HELP, 'InvalidSiteUrl', 400);
  }
  return z.request({
    url: apiUrl(siteUrl, path, params),
    method,
    body,
    skipThrowForStatus,
  });
};

const addApiKey = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers.Accept = 'application/json';
  if (bundle.authData && bundle.authData.api_key) {
    request.headers[KEY_HEADER] = String(bundle.authData.api_key).trim();
  }
  return request;
};

const responseData = (response) => {
  try {
    return response.data && typeof response.data === 'object' ? response.data : {};
  } catch (error) {
    return {};
  }
};

const handleErrors = (response, z) => {
  if (response.status < 400 || (response.request && response.request.skipThrowForStatus)) {
    return response;
  }
  const data = responseData(response);
  const message = typeof data.message === 'string' ? data.message : '';
  if (response.status === 401) {
    throw new z.errors.ExpiredAuthError(
      message || 'The API key is wrong or was revoked. Create a new key on SurveyJS Forms > Settings > Integrations in WordPress and reconnect.'
    );
  }
  if (response.status === 404 && (!data.code || data.code === 'rest_no_route')) {
    throw new z.errors.Error(NOT_FOUND_HELP, 'ApiNotFound', 404);
  }
  throw new z.errors.Error(
    message || `The site answered with HTTP ${response.status}. ${NOT_FOUND_HELP}`,
    data.code || 'ApiError',
    response.status
  );
};

module.exports = {
  addApiKey,
  apiUrl,
  handleErrors,
  normalizeSiteUrl,
  request,
};
