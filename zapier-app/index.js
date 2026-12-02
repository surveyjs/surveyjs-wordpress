const { version } = require('./package.json');
const { version: platformVersion } = require('zapier-platform-core');

const api = require('./lib/api');
const authentication = require('./authentication');
const form = require('./triggers/form');
const newEntry = require('./triggers/new_entry');

module.exports = {
  version,
  platformVersion,
  authentication,
  beforeRequest: [api.addApiKey],
  afterResponse: [api.handleErrors],
  triggers: {
    [form.key]: form,
    [newEntry.key]: newEntry,
  },
};
