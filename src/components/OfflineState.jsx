export default function OfflineState({ onRetry }) {
  return (
    <div className="state state-offline" role="alert">
      <h2>You are offline</h2>
      <p>This page has not been saved on your device yet. Pages and games you opened while online stay available offline.</p>
      {onRetry && <button type="button" className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}
