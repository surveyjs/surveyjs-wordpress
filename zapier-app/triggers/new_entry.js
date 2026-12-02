const api = require('../lib/api');

const formId = (bundle) => Number(bundle.inputData.form_id);

const subscribe = (z, bundle) =>
  api
    .request(z, bundle, {
      method: 'POST',
      path: '/hooks',
      body: {
        form_id: formId(bundle),
        target_url: bundle.targetUrl,
        app: 'zapier',
      },
    })
    .then((response) => response.data);

const unsubscribe = async (z, bundle) => {
  const response = await api.request(z, bundle, {
    method: 'DELETE',
    path: `/hooks/${encodeURIComponent(bundle.subscribeData.id)}`,
    skipThrowForStatus: true,
  });
  if (response.status >= 400 && ![401, 404].includes(response.status)) {
    throw new z.errors.Error(`Could not remove the subscription: HTTP ${response.status}.`, 'UnsubscribeFailed', response.status);
  }
  return { id: bundle.subscribeData.id };
};

const receive = (z, bundle) => {
  const entry = bundle.cleanedRequest || {};
  if (entry.form_id && Number(entry.form_id) !== formId(bundle)) {
    return [];
  }
  return [entry];
};

const latestEntries = (z, bundle) =>
  api
    .request(z, bundle, {
      path: `/forms/${formId(bundle)}/entries`,
      params: { limit: 3, sample_if_empty: 1 },
    })
    .then((response) => response.data);

const answerFields = async (z, bundle) => {
  if (!bundle.inputData.form_id) {
    return [];
  }
  const response = await api.request(z, bundle, { path: `/forms/${formId(bundle)}/fields` });
  return (Array.isArray(response.data) ? response.data : []).map((field) => ({
    key: `answers__${field.name}`,
    label: field.title || field.name,
  }));
};

module.exports = {
  key: 'new_entry',
  noun: 'Entry',
  display: {
    label: 'New Entry',
    description: 'Triggers when a form gets a new entry.',
  },
  operation: {
    type: 'hook',
    inputFields: [
      {
        key: 'form_id',
        label: 'Form',
        required: true,
        dynamic: 'form.id.name',
        altersDynamicFields: true,
        helpText: 'The form whose new entries start this Zap.',
      },
    ],
    performSubscribe: subscribe,
    performUnsubscribe: unsubscribe,
    perform: receive,
    performList: latestEntries,
    sample: {
      id: '125',
      entry_id: 125,
      form_id: 12,
      form_name: 'Contact form',
      submitted_at: '2026-11-26T10:15:00+00:00',
      entry_url: 'https://example.com/wp-admin/admin.php?page=surveyjs_results&id=12&entry=125',
      site_name: 'Example',
      site_url: 'https://example.com/',
      answers: {
        name: 'Ann Lee',
        email: 'ann@example.com',
        message: 'Hello!',
      },
      all_fields: 'Name: Ann Lee\nEmail: ann@example.com\nMessage: Hello!',
    },
    outputFields: [
      { key: 'id', label: 'ID' },
      { key: 'entry_id', label: 'Entry ID', type: 'integer' },
      { key: 'form_id', label: 'Form ID', type: 'integer' },
      { key: 'form_name', label: 'Form Name' },
      { key: 'submitted_at', label: 'Submitted At', type: 'datetime' },
      { key: 'entry_url', label: 'Entry URL' },
      { key: 'site_name', label: 'Site Name' },
      { key: 'site_url', label: 'Site URL' },
      { key: 'all_fields', label: 'All Answers' },
      answerFields,
    ],
  },
};
