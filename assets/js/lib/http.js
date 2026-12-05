/*
 * Requests to Vivace's endpoints. Vivace treats a request as XHR (layout "ajax", JSON answers) by the header
 * X-Requested-With or the parameter _xml_http_request.
 */
export const XHR_HEADERS = { 'X-Requested-With': 'XMLHttpRequest' };

/*
 * A request that failed: no answer (network), a redirect to another page (the login page once the session ended), an
 * error status (getHtml()), or not the answer expected. The callers show it (failure() of lib/modal.js) instead of the
 * answer; any other error is one of the code and goes on (failedRequest()).
 */
export class RequestError extends Error {}

/* fetch() for Vivace's endpoints, failing with a RequestError for no answer or a redirect to another page */
export async function request(url, init = {}) {
    let response;
    try {
        response = await fetch(url, { credentials: 'same-origin', ...init, headers: { ...XHR_HEADERS, ...init.headers } });
    } catch (error) {
        throw new RequestError(`No answer: ${url}`, { cause: error });
    }
    if (response.redirected && new URL(response.url).pathname !== new URL(url, globalThis.location?.href).pathname) {
        throw new RequestError(`Redirected to ${response.url}`);
    }

    return response;
}

export async function getHtml(url) {
    const response = await request(url);
    if (!response.ok) {
        throw new RequestError(`${response.status} ${response.statusText}: ${url}`);
    }

    return response.text();
}

export async function postForm(url, form, submitter = null, accept = 'text/html') {
    const data = submitter ? new FormData(form, submitter) : new FormData(form);
    data.append('_xml_http_request', 'true');

    return request(url, { method: 'POST', body: data, headers: { Accept: accept } });
}

/* For a catch block: a failed request is the caller's to show, any other error (one of the code) is thrown again. */
export function failedRequest(error) {
    if (!(error instanceof RequestError)) {
        throw error;
    }
}

export function htmlToElement(html) {
    const template = document.createElement('template');
    template.innerHTML = html.trim();

    return template.content.firstElementChild;
}
