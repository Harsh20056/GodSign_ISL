import { supabaseAdmin } from './config/supabase.js';
import { getUserFromToken } from './middleware/auth.js';
import { getTabletIdFor, parseTabletId } from './tablets.js';

const STAFF_ROLES = ['admin', 'operator'];
const kioskRoom = (tabletId) => `kiosk:${tabletId}`;
const staffRoom = (tabletId) => `staff:${tabletId}`;

/** Live link between staff dashboards and kiosk tablets. */
export const handleLiveConnections = (io) => {
  const isTabletConnected = (tabletId) => (io.sockets.adapter.rooms.get(kioskRoom(tabletId))?.size ?? 0) > 0;

  const tellStaff = (tabletId) =>
    io.to(staffRoom(tabletId)).emit('tablet_status', { connected: isTabletConnected(tabletId) });

  io.on('connection', (socket) => {
    // Kiosks are used without signing in, so they may only listen
    socket.on('kiosk_join', (data) => {
      const tabletId = data?.tabletId;
      if (!parseTabletId(tabletId)) return;

      const previousId = socket.data.tabletId;
      if (previousId && previousId !== tabletId) {
        socket.leave(kioskRoom(previousId));
        tellStaff(previousId);
      }
      socket.join(kioskRoom(tabletId));
      socket.data.tabletId = tabletId;
      tellStaff(tabletId);
    });

    // Staff prove who they are. Their tablet follows from their account, never from the browser.
    socket.on('staff_join', async (data, acknowledge) => {
      try {
        const user = await getUserFromToken(data?.token);
        if (!STAFF_ROLES.includes(user.role)) throw new Error('Only staff can use a kiosk tablet');

        const tabletId = getTabletIdFor(user);
        if (!parseTabletId(tabletId)) throw new Error('This account has no department');
        socket.data.user = user;
        socket.join(staffRoom(tabletId));
        acknowledge?.({ ok: true, tabletId, connected: isTabletConnected(tabletId) });
      } catch (error) {
        acknowledge?.({ ok: false, error: error.message });
      }
    });

    socket.on('send_to_tablet', async (data, acknowledge) => {
      const { user } = socket.data;
      const messageId = data?.messageId;

      if (!user || typeof messageId !== 'string' || !/^[a-z]{1,30}$/.test(messageId)) {
        acknowledge?.({ ok: false, error: 'NOT_ALLOWED' });
        return;
      }
      const tabletId = getTabletIdFor(user);
      if (!isTabletConnected(tabletId)) {
        acknowledge?.({ ok: false, error: 'NO_TABLET' });
        return;
      }

      io.to(kioskRoom(tabletId)).emit('receive_phrase', { messageId });
      acknowledge?.({ ok: true });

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
