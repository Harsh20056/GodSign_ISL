// Checks the live kiosk link against people who send wrong or harmful messages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { io as connect } from 'socket.io-client';

dotenv.config();
const { handleLiveConnections } = await import('../liveConnections.js');
const { getKioskCode } = await import('../tablets.js');

const crashes = [];
process.on('unhandledRejection', (error) => crashes.push(error));

test('Live connections', async (t) => {
  const httpServer = createServer();
  const io = new Server(httpServer);
  handleLiveConnections(io);
  await new Promise((resolve) => httpServer.listen(0, resolve));
  const url = `http://localhost:${httpServer.address().port}`;

  const clients = [];
  const open = async () => {
    const client = connect(url, { transports: ['websocket'], forceNew: true, reconnection: false });
    clients.push(client);
    await new Promise((resolve) => client.once('connect', resolve));
    return client;
  };
  const ask = (client, name, data) => client.timeout(10_000).emitWithAck(name, data);

  await t.test('bad messages do not crash the server', async () => {
    const client = await open();
    for (const name of ['kiosk_join', 'staff_join', 'send_to_tablet']) {
      for (const args of [[], [null], ['text', 'not a function'], [{}, 5], [{ token: {}, messageId: [] }, {}]]) {
        client.emit(name, ...args);
      }
    }
    assert.deepEqual(await ask(client, 'send_to_tablet', { messageId: 'help' }), { ok: false, error: 'NOT_ALLOWED' });
    assert.deepEqual(crashes, []);
  });

  await t.test('a real tablet needs its code, a demo tablet does not', async () => {
    const client = await open();
    assert.equal((await ask(client, 'kiosk_join', { tabletId: 'counter-police' })).ok, false);
    assert.equal((await ask(client, 'kiosk_join', { tabletId: 'counter-police', code: getKioskCode('counter-health') })).ok, false);
    assert.equal((await ask(client, 'kiosk_join', { tabletId: 'counter-police', code: getKioskCode('counter-police') })).ok, true);
    assert.equal((await ask(client, 'kiosk_join', { tabletId: 'demo-police' })).ok, true);
  });

  await t.test('staff need a valid login', async () => {
    const client = await open();
    for (const token of [undefined, 'fake', { a: 1 }]) {
      assert.deepEqual(await ask(client, 'staff_join', { token }), { ok: false, error: 'NOT_ALLOWED' });
    }
  });

  await t.test('someone who floods the server is disconnected', async () => {
    const [flooder, visitor] = [await open(), await open()];
    const disconnected = new Promise((resolve) => flooder.once('disconnect', resolve));
    for (let i = 0; i < 40; i += 1) flooder.emit('kiosk_join', {});
    await disconnected;
    assert.equal((await ask(visitor, 'kiosk_join', { tabletId: 'demo-police' })).ok, true);
  });

  clients.forEach((client) => client.close());
  await io.close();
});
