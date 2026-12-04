import './InnovationCoreFallback.css';

export default function InnovationCoreFallback() {
  return (
    <div className="core-fallback" aria-hidden="true">
      <div className="core-fallback__glow" />
      <div className="core-fallback__ring core-fallback__ring--outer" />
      <div className="core-fallback__ring core-fallback__ring--mid" />
      <div className="core-fallback__ring core-fallback__ring--inner" />
      <div className="core-fallback__nucleus">
        <div className="core-fallback__nucleus-core" />
      </div>
    </div>
  );
}

