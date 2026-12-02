import React, { useState } from 'react';

interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
  isValid?: boolean;
}

interface StepWizardProps {
  steps: Step[];
  onComplete: () => void;
}

const StepWizard: React.FC<StepWizardProps> = ({ steps, onComplete }) => {
  if (steps.length === 0) {
    throw new Error('At least one step is required');
  }

  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const goBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const goNext = () => {
    if (currentStepIndex < steps.length - 1 && steps[currentStepIndex].isValid !== false) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const isLastStep = currentStepIndex === steps.length - 1;

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <button
            key={step.id}
            disabled={index !== currentStepIndex}
            onClick={() => setCurrentStepIndex(index)}
          >
            {step.title}
          </button>
        ))}
      </div>
      <div>{steps[currentStepIndex].content}</div>
      <div>
        <button onClick={goBack} disabled={currentStepIndex === 0}>
          Back
        </button>
        <button onClick={goNext} disabled={steps[currentStepIndex].isValid === false}>
          {isLastStep ? 'Finish' : 'Next'}
        </button>
      </div>
      {isLastStep && (
        <button onClick={onComplete} disabled={steps[currentStepIndex].isValid === false}>
          Finish
        </button>
      )}
    </div>
  );
};

export { StepWizard };
