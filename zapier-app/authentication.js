const api = require('./lib/api');

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'site_url',
      label: 'Site Address',
      type: 'string',
      required: true,
      helpText:
        'The address of your WordPress site, for example `https://example.com`. Copy it from **SurveyJS Forms > Settings > Integrations** in WordPress. The site must open over HTTPS.',
    },
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText:
        'Generate a key on **SurveyJS Forms > Settings > Integrations** in WordPress and paste it here. It starts with `sjs_`.',
    },
  ],
  test: (z, bundle) => api.request(z, bundle, { path: '/me' }).then((response) => response.data),
  connectionLabel: (z, bundle) => bundle.inputData.site_name || api.normalizeSiteUrl(bundle.authData.site_url) || '',
};
