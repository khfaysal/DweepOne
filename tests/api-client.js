export async function call(handler, { method = 'GET', body, cookie, query = {}, headers = {} } = {}) {
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value },
    status(code) { this.code = code; return this },
    json(data) { this.body = JSON.parse(JSON.stringify(data)) },
    end() {},
  }
  await handler({
    method, body, query, socket: { remoteAddress: '127.0.0.1' },
    headers: { host: 'localhost', 'content-type': 'application/json', cookie, ...headers },
  }, response)
  return response
}
export const post = (handler, body, cookie) => call(handler, { method: 'POST', body, cookie })

