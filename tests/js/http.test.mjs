import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { RequestError, failedRequest, getHtml } from '../../assets/js/lib/http.js';

/* Requests to Vivace's endpoints (assets/js/lib/http.js), against a stub of fetch(). */
const realFetch = globalThis.fetch;
afterEach(() => {
    globalThis.fetch = realFetch;
});
const answer = (ok, status, body = '') => {
    globalThis.fetch = async () => ({ ok, status, statusText: '', text: async () => body });
};

test('the HTML of an answer that went well', async () => {
    answer(true, 200, '<p>Ada</p>');
    assert.equal(await getHtml('/short'), '<p>Ada</p>');
});

test('an error status fails, so the page shows no error page in its place', async () => {
    answer(false, 500, '<html>Error</html>');
    await assert.rejects(getHtml('/short'), RequestError);
});

test('no answer fails as a request', async () => {
    globalThis.fetch = async () => {
        throw new TypeError('Failed to fetch');
    };
    await assert.rejects(getHtml('/short'), RequestError);
});

test('a redirect to another page fails: the login page once the session ended', async () => {
    globalThis.fetch = async () => ({ ok: true, status: 200, redirected: true, url: 'http://localhost/login', text: async () => '<form>' });
    await assert.rejects(getHtml('http://localhost/admin/core/get-short-object-description'), RequestError);

    // a redirect to the same page (e.g. a list that drops "filters=reset") is the answer
    globalThis.fetch = async () => ({ ok: true, status: 200, redirected: true, url: 'http://localhost/admin/post/list', text: async () => '<table>' });
    assert.equal(await getHtml('http://localhost/admin/post/list?filters=reset'), '<table>');
});

test('an error of the code is no failed request', () => {
    assert.doesNotThrow(() => failedRequest(new RequestError('500')));
    assert.throws(() => failedRequest(new TypeError('x is undefined')), TypeError);
});
