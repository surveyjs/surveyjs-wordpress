const api = require('../lib/api');

module.exports = {
  key: 'form',
  noun: 'Form',
  display: {
    label: 'New Form',
    description: 'Lists the forms of the site for the Form dropdown.',
    hidden: true,
  },
  operation: {
    perform: (z, bundle) => api.request(z, bundle, { path: '/forms' }).then((response) => response.data),
    sample: {
      id: 12,
      name: 'Contact form',
    },
    outputFields: [
      { key: 'id', label: 'Form ID', type: 'integer' },
      { key: 'name', label: 'Form Name' },
    ],
  },
};
