import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OnlineBadge() {
  const online = useOnlineStatus();
  return (
    <span className={`badge-status ${online ? 'is-online' : 'is-offline'}`} role="status">
      <span className="dot" aria-hidden="true" />
      {online ? 'Online' : 'Offline'}
    </span>
  );
}
