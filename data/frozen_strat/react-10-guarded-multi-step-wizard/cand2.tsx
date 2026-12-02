import React, { useState } from 'react';

interface Step {
  id: number;
  title: string;
  content: React.ReactNode;
  isValid?: boolean;
}

interface StepWizardProps {
  steps: Step[];
  onComplete: () => void;
}

const StepWizard: React.FC<StepWizardProps> = ({ steps, onComplete }) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const canGoBack = activeStepIndex > 0;
  const canGoNext = activeStepIndex < steps.length - 1 && steps[activeStepIndex].isValid !== false;
  const isLastStep = activeStepIndex === steps.length - 1;

  const handleBack = () => {
    if (canGoBack) {
      setActiveStepIndex(activeStepIndex - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setActiveStepIndex(activeStepIndex + 1);
    }
  };

  const handleFinish = () => {
    if (isLastStep && steps[activeStepIndex].isValid !== false) {
      onComplete();
    }
  };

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
        <button onClick={handleBack} disabled={!canGoBack}>
          Back
        </button>
        <button onClick={handleNext} disabled={!canGoNext}>
          Next
        </button>
        {isLastStep && (
          <button onClick={handleFinish}>
            Finish
          </button>
        )}
      </div>
    </div>
  );
};

export { StepWizard };
