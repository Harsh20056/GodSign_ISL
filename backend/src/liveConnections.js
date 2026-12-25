import { supabaseAdmin } from './config/supabase.js';
import { getActiveUser, getUserFromToken } from './middleware/auth.js';
import { getKioskCode, getTabletIdFor, isTrustedTablet, parseTabletId } from './tablets.js';

const STAFF_ROLES = ['admin', 'operator'];
const MAX_EVENTS = 30; // per connection, in each period
const PERIOD_MS = 10_000;

const kioskRoom = (tabletId) => `kiosk:${tabletId}`;
const staffRoom = (tabletId) => `staff:${tabletId}`;

/** Live link between staff dashboards and kiosk tablets. */
export const handleLiveConnections = (io) => {
  const isTabletConnected = (tabletId) => (io.sockets.adapter.rooms.get(kioskRoom(tabletId))?.size ?? 0) > 0;

  const tellStaff = (tabletId) =>
    io.to(staffRoom(tabletId)).emit('tablet_status', { connected: isTabletConnected(tabletId) });

  io.on('connection', (socket) => {
    let eventCount = 0;
    let periodStart = Date.now();

    // Anyone can send anything here, so no message may crash the server or flood it
    const listen = (name, handler) =>
      socket.on(name, async (data, acknowledge) => {
        if (Date.now() - periodStart > PERIOD_MS) {
          periodStart = Date.now();
          eventCount = 0;
        }
        eventCount += 1;
        if (eventCount > MAX_EVENTS) return socket.disconnect(true);

        const reply = typeof acknowledge === 'function' ? acknowledge : () => {};
        try {
          await handler(data, reply);
        } catch (error) {
          console.error(`Live message ${name} failed:`, error.message);
          reply({ ok: false, error: 'SERVER_ERROR' });
        }
      });

    // Kiosks are used without signing in, so they may only listen
    listen('kiosk_join', (data, reply) => {
      const tabletId = data?.tabletId;
      if (!isTrustedTablet(tabletId, data?.code)) return reply({ ok: false, error: 'NOT_ALLOWED' });

      const previousId = socket.data.tabletId;
      if (previousId && previousId !== tabletId) {
        socket.leave(kioskRoom(previousId));
        tellStaff(previousId);
      }
      socket.join(kioskRoom(tabletId));
      socket.data.tabletId = tabletId;
      tellStaff(tabletId);
      reply({ ok: true });
    });

    // Staff prove who they are. Their tablet follows from their account, never from the browser.
    listen('staff_join', async (data, reply) => {
      const user = await getUserFromToken(data?.token).catch(() => null);
      const tabletId = user && getTabletIdFor(user);
      if (!user || !STAFF_ROLES.includes(user.role) || !parseTabletId(tabletId)) {
        return reply({ ok: false, error: 'NOT_ALLOWED' });
      }
      socket.data.userId = user.id;
      socket.join(staffRoom(tabletId));
      reply({
        ok: true,
        tabletId,
        kioskCode: user.isDemo ? null : getKioskCode(tabletId),
        connected: isTabletConnected(tabletId),
      });
    });

    listen('send_to_tablet', async (data, reply) => {
      const messageId = data?.messageId;
      if (!socket.data.userId || typeof messageId !== 'string' || !/^[a-z]{1,30}$/.test(messageId)) {
        return reply({ ok: false, error: 'NOT_ALLOWED' });
      }

      // Checked again each time: the account may have been switched off since the dashboard opened
      const user = await getActiveUser(socket.data.userId).catch(() => null);
      if (!user || !STAFF_ROLES.includes(user.role)) return reply({ ok: false, error: 'NOT_ALLOWED' });

      const tabletId = getTabletIdFor(user);
      if (!isTabletConnected(tabletId)) return reply({ ok: false, error: 'NO_TABLET' });

      io.to(kioskRoom(tabletId)).emit('receive_phrase', { messageId });
      reply({ ok: true });

      // The visitor sees the message first. Saving it for the report must not delay that.
      const { error } = await supabaseAdmin.from('kiosk_messages').insert({
        message_id: messageId,
        department: parseTabletId(tabletId).department,
        is_demo: user.isDemo,
        sent_by: user.id,
      });
      if (error) console.error('Could not save a kiosk message:', error.message);
    });

    socket.on('disconnect', () => {
      if (socket.data.tabletId) tellStaff(socket.data.tabletId);
    });
  });
};
