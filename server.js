const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const username = process.env.LOGIN_USERNAME;
const password = process.env.LOGIN_PASSWORD;

if (!username || !password) {
    console.error('Set LOGIN_USERNAME and LOGIN_PASSWORD before starting the server.');
    process.exit(1);
}

const expectedUsernameHash = crypto.createHash('sha256').update(username).digest();
const expectedPasswordHash = crypto.createHash('sha256').update(password).digest();
const staticFiles = {
    '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
    '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
    '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
    '/file.js': { file: 'file.js', type: 'text/javascript; charset=utf-8' }
};

function sendJson(response, statusCode, body) {
    response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
    const chunks = [];
    let size = 0;

    for await (const chunk of request) {
        size += chunk.length;
        if (size > 4096) {
            throw new RangeError('Request body is too large.');
        }
        chunks.push(chunk);
    }

    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function matches(expectedHash, value) {
    return typeof value === 'string'
        && crypto.timingSafeEqual(expectedHash, crypto.createHash('sha256').update(value).digest());
}

async function handleRequest(request, response) {
    const requestUrl = new URL(request.url, 'http://localhost');

    if (requestUrl.pathname === '/api/login') {
        if (request.method !== 'POST') {
            response.writeHead(405, { Allow: 'POST' });
            response.end();
            return;
        }

        let body;
        try {
            body = await readJsonBody(request);
        } catch (error) {
            const statusCode = error instanceof RangeError ? 413 : 400;
            sendJson(response, statusCode, { message: 'Invalid sign-in request.' });
            return;
        }

        const credentials = body !== null && typeof body === 'object' ? body : {};
        const usernameMatches = matches(expectedUsernameHash, credentials.username);
        const passwordMatches = matches(expectedPasswordHash, credentials.password);

        if (!usernameMatches || !passwordMatches) {
            sendJson(response, 401, { message: 'Incorrect username or password.' });
            return;
        }

        sendJson(response, 200, { message: 'Sign-in successful.' });
        return;
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' });
        response.end();
        return;
    }

    const asset = staticFiles[requestUrl.pathname];
    if (!asset) {
        response.writeHead(404);
        response.end('Not found.');
        return;
    }

    const filePath = path.join(__dirname, asset.file);
    const content = await fs.promises.readFile(filePath);
    response.writeHead(200, {
        'Content-Type': asset.type,
        'Content-Length': content.length,
        'X-Content-Type-Options': 'nosniff'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
}

const server = http.createServer((request, response) => {
    handleRequest(request, response).catch((error) => {
        console.error('Request failed:', error.message);
        if (!response.headersSent) {
            sendJson(response, 500, { message: 'The local sign-in server encountered an error.' });
        } else {
            response.destroy();
        }
    });
});

server.listen(5500, '127.0.0.1', () => {
    console.log('Sign-in demo available at http://127.0.0.1:5500');
});
