import { useCallback, useEffect, useState } from 'react';
import { getAccessToken } from '../utils/api';
import { getKioskLink } from '../utils/kioskTablet';
import { socket } from '../utils/socketClient';

/**
 * The dashboard's live link to its department's kiosk tablet.
 * status: 'connecting' | 'connected' | 'no_tablet' | 'offline'
 */
export default function useStaffTablet() {
  const [kioskLink, setKioskLink] = useState(null);
  const [status, setStatus] = useState('connecting');

  useEffect(() => {
    let active = true;

    const joinAsStaff = async () => {
      const token = await getAccessToken();
      if (!active) return;
      socket.timeout(8000).emit('staff_join', { token }, (error, reply) => {
        if (!active) return;
        if (error || !reply.ok) return setStatus('offline');
        setKioskLink(getKioskLink(reply.tabletId, reply.kioskCode));
        setStatus(reply.connected ? 'connected' : 'no_tablet');
      });
    };
    const handleStatus = ({ connected }) => setStatus(connected ? 'connected' : 'no_tablet');
    const handleOffline = () => setStatus('offline');

    socket.on('connect', joinAsStaff);
    socket.on('tablet_status', handleStatus);
    socket.on('disconnect', handleOffline);
    socket.on('connect_error', handleOffline);
    if (socket.connected) joinAsStaff();
    else socket.connect();

    return () => {
      active = false;
      socket.off('connect', joinAsStaff);
      socket.off('tablet_status', handleStatus);
      socket.off('disconnect', handleOffline);
      socket.off('connect_error', handleOffline);
      socket.disconnect();
    };
  }, []);

  /** Resolves to true once the kiosk has been sent the message. */
  const sendMessage = useCallback(async (messageId) => {
    if (!socket.connected) return false;
    try {
      const reply = await socket.timeout(3000).emitWithAck('send_to_tablet', { messageId });
      return reply.ok;
    } catch {
      return false;
    }
  }, []);

  return { kioskLink, status, sendMessage };
}
