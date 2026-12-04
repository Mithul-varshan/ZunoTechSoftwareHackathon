import { Check } from 'lucide-react';

const STAGES = [
  { key: 'registered', label: 'Registered' },
  { key: 'round_1', label: 'Round 1' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'round_2', label: 'Round 2' },
  { key: 'finalists', label: 'Finalists' },
  { key: 'completed', label: 'Completed' },
];

function getStageIndex(stageStatus) {
  switch (stageStatus) {
    case 'registered':
      return 0;
    case 'round_1_submitted':
      return 1;
    case 'shortlisted_round_2':
      return 2;
    case 'round_2_submitted':
      return 3;
    case 'finalist_round_3':
    case 'round_3_submitted':
      return 4;
    case 'completed':
      return 5;
    default:
      return 0;
  }
}

export default function ProgressTracker({ stageStatus }) {
  const isRejected = stageStatus === 'rejected';
  const activeIdx = getStageIndex(stageStatus);

  return (
    <div className="glass-panel dash-progress-panel">
      <div className="dash-progress-head">
        <h2>Competition Progress</h2>
        {isRejected ? (
          <span className="badge badge-rose">Not Shortlisted Further</span>
        ) : (
          <span className="badge badge-blue">{stageStatus.replace(/_/g, ' ')}</span>
        )}
      </div>

      <div className="dash-progress-track">
        {STAGES.map((stage, idx) => {
          const done = !isRejected && idx <= activeIdx;
          const current = !isRejected && idx === activeIdx;
          return (
            <div
              key={stage.key}
              className={`dash-progress-step ${done ? 'is-done' : ''} ${
                current ? 'is-current' : ''
              }`}
            >
              <div className="dash-progress-dot">
                {done ? <Check size={13} /> : idx + 1}
              </div>
              <span>{stage.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

