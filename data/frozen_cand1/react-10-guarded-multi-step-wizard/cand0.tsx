import React, { useState } from 'react';

// Tricky edge cases:
// - What if steps array is empty or contains invalid step objects?
// - How to handle step validation and navigation correctly?
// - What happens when onComplete is called with invalid step?

export const StepWizard: React.FC<{ steps: { id: string; title: string; content: React.ReactNode; isValid?: boolean }[]; onComplete: () => void }> = ({ steps, onComplete }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const handleNext = () => {
    if (activeStepIndex < steps.length - 1 && (steps[activeStepIndex].isValid === undefined || steps[activeStepIndex].isValid)) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const handleBack = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  const handleFinish = () => {
    if (steps[activeStepIndex].isValid !== false) {
      onComplete();
    }
  };

  if (steps.length === 0) {
    return <div>No steps provided.</div>;
  }

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => setActiveStepIndex(index)}
            disabled={index !== activeStepIndex}
          >
            {step.title}
          </button>
        ))}
      </div>
      <div>{steps[activeStepIndex].content}</div>
      <div>
        <button onClick={handleBack} disabled={activeStepIndex === 0}>
          Back
        </button>
        <button onClick={handleNext} disabled={steps[activeStepIndex].isValid === false}>
          Next
        </button>
        {activeStepIndex === steps.length - 1 && (
          <button onClick={handleFinish}>Finish</button>
        )}
      </div>
    </div>
  );
};
