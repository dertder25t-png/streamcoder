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

  const isLastStep = activeStepIndex === steps.length - 1;
  const currentStep = steps[activeStepIndex];

  const handleFinish = () => {
    if (currentStep.isValid !== false) {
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
      <div>{currentStep.content}</div>
      <div>
        <button onClick={handleBack} disabled={activeStepIndex === 0}>
          Back
        </button>
        <button onClick={handleNext} disabled={currentStep.isValid === false}>
          {isLastStep ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
};

export { StepWizard };
