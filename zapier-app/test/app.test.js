const zapier = require('zapier-platform-core');
const nock = require('nock');

const App = require('../index');

const appTester = zapier.createAppTester(App);
const site = 'https://example.com';
const authData = { site_url: 'example.com/', api_key: 'sjs_test' };
const route = (path) => ({ rest_route: `/surveyjs/v1${path}` });

afterEach(() => nock.cleanAll());

describe('authentication', () => {
  it('checks the key', async () => {
    nock(site, { reqheaders: { 'x-surveyjs-key': 'sjs_test' } })
      .get('/')
      .query(route('/me'))
      .reply(200, { site_name: 'Example', site_url: `${site}/` });
    const result = await appTester(App.authentication.test, { authData });
    expect(result.site_name).toBe('Example');
  });

  it('rejects an http address', async () => {
    await expect(
      appTester(App.authentication.test, { authData: { site_url: 'http://example.com', api_key: 'sjs_test' } })
    ).rejects.toThrow(/https:\/\//);
  });

  it('explains a wrong key', async () => {
    nock(site).get('/').query(route('/me')).reply(401, { code: 'surveyjs_invalid_key', message: 'The API key is wrong or was revoked.' });
    await expect(appTester(App.authentication.test, { authData })).rejects.toThrow(/wrong or was revoked/);
  });
});

describe('new entry', () => {
  const trigger = App.triggers.new_entry.operation;

  it('subscribes and unsubscribes', async () => {
    nock(site)
      .post('/', { form_id: 12, target_url: 'https://hooks.zapier.com/hooks/standard/1/abc/', app: 'zapier' })
      .query(route('/hooks'))
      .reply(201, { id: 'habc', form_id: 12 });
    nock(site).delete('/').query(route('/hooks/habc')).reply(404, { code: 'surveyjs_hook_not_found' });
    const subscribeData = await appTester(trigger.performSubscribe, {
      authData,
      inputData: { form_id: '12' },
      targetUrl: 'https://hooks.zapier.com/hooks/standard/1/abc/',
    });
    expect(subscribeData.id).toBe('habc');
    await appTester(trigger.performUnsubscribe, { authData, inputData: { form_id: '12' }, subscribeData });
  });

  it('passes the posted entry on', async () => {
    const entry = { id: '7', form_id: 12, answers: { email: 'ann@example.com' } };
    const result = await appTester(trigger.perform, { authData, inputData: { form_id: '12' }, cleanedRequest: entry });
    expect(result).toEqual([entry]);
  });

  it('loads the latest entries for the test step', async () => {
    nock(site)
      .get('/')
      .query({ ...route('/forms/12/entries'), limit: '3', sample_if_empty: '1' })
      .reply(200, [{ id: 'sample', form_id: 12, answers: {}, is_sample: true }]);
    const result = await appTester(trigger.performList, { authData, inputData: { form_id: '12' } });
    expect(result[0].id).toBe('sample');
  });
});
