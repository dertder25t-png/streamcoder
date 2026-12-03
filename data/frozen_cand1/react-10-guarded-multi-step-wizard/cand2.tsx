import React, { useState } from 'react';

// Comments:
// - Edge cases: What if steps array is empty or contains invalid step objects?
// - Boundary: Ensure active index is within [0, steps.length - 1].
// - Cleanup: No specific cleanup needed in this component.

export interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
  isValid?: boolean;
}

export interface StepWizardProps {
  steps: Step[];
  onComplete: () => void;
}

export const StepWizard: React.FC<StepWizardProps> = ({ steps, onComplete }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const handleNext = () => {
    if (activeStepIndex < steps.length - 1) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const handleBack = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  const handleFinish = () => {
    if (activeStepIndex === steps.length - 1 && steps[activeStepIndex].isValid !== false) {
      onComplete();
    }
  };

  if (steps.length === 0) {
    return <div>No steps provided.</div>;
  }

  const currentStep = steps[activeStepIndex];

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <span key={step.id} style={{ marginRight: '10px' }}>
            {index + 1}
          </span>
        ))}
      </div>
      <div>
        <h2>{currentStep.title}</h2>
        <div>{currentStep.content}</div>
      </div>
      <div>
        <button onClick={handleBack} disabled={activeStepIndex === 0}>
          Back
        </button>
        <button onClick={handleNext} disabled={currentStep.isValid === false}>
          Next
        </button>
        {activeStepIndex === steps.length - 1 && (
          <button onClick={handleFinish}>Finish</button>
        )}
      </div>
    </div>
  );
};
