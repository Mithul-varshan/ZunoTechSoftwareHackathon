import { Check } from 'lucide-react';
import './StepIndicator.css';

const STEPS = [
  { number: 1, title: 'Team Details' },
  { number: 2, title: 'Team Members' },
  { number: 3, title: 'Idea Information' },
  { number: 4, title: 'Payment' },
];

export default function StepIndicator({ currentStep }) {
  return (
    <nav className="reg-steps" aria-label="Registration Progress">
      {STEPS.map((step) => {
        const isCompleted = currentStep > step.number;
        const isActive = currentStep === step.number;
        return (
          <div
            key={step.number}
            className={`reg-step ${isActive ? 'reg-step--active' : ''} ${
              isCompleted ? 'reg-step--done' : ''
            }`}
          >
            <div className="reg-step__circle">
              {isCompleted ? <Check size={15} /> : step.number}
            </div>
            <div className="reg-step__meta">
              <span className="reg-step__label">Step 0{step.number}</span>
              <span className="reg-step__title">{step.title}</span>
            </div>
          </div>
        );
      })}
    </nav>
  );
}

