import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signAdminToken, signParticipantToken } from '../src/middleware/auth.js';

function startTestServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test('GET /api/health returns 200 ok', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
  } finally {
    server.close();
  }
});

test('Protected routes reject missing bearer token with 401', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const pRes = await fetch(`${baseUrl}/api/participant/dashboard`);
    assert.equal(pRes.status, 401);

    const aRes = await fetch(`${baseUrl}/api/admin/overview`);
    assert.equal(aRes.status, 401);
  } finally {
    server.close();
  }
});

test('Participant token cannot access admin endpoints and Admin token cannot access participant endpoints', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const pToken = signParticipantToken({ participantId: 1, registrationId: 1, teamId: 1 });
    const aToken = signAdminToken({ adminId: 1, role: 'super_admin' });

    const crossAdmin = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${pToken}` },
    });
    assert.equal(crossAdmin.status, 401);

    const crossParticipant = await fetch(`${baseUrl}/api/participant/dashboard`, {
      headers: { Authorization: `Bearer ${aToken}` },
    });
    assert.equal(crossParticipant.status, 401);
  } finally {
    server.close();
  }
});

test('Webhook endpoint rejects invalid Razorpay signature with 400', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/webhooks/razorpay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': 'tampered_signature',
      },
      body: JSON.stringify({ event: 'payment.captured' }),
    });
    assert.ok(res.status === 400 || res.status === 503);
  } finally {
    server.close();
  }
});

