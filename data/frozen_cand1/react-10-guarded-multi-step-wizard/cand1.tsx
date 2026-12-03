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

  const isLastStep = activeStepIndex === steps.length - 1;
  const currentStep = steps[activeStepIndex];

  const handleNext = () => {
    if (activeStepIndex < steps.length - 1 && (isLastStep || currentStep.isValid)) {
      setActiveStepIndex(prevIndex => prevIndex + 1);
    }
  };

  const handleBack = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex(prevIndex => prevIndex - 1);
    }
  };

  const handleFinish = () => {
    if (isLastStep && currentStep.isValid !== false) {
      onComplete();
    }
  };

  return (
    <div>
      <ul>
        {steps.map((step, index) => (
          <li key={step.id} className={index === activeStepIndex ? 'active' : ''}>
            {step.title}
          </li>
        ))}
      </ul>
      <div>{currentStep.content}</div>
      <div>
        {activeStepIndex > 0 && <button onClick={handleBack}>Back</button>}
        <button onClick={handleNext} disabled={!currentStep.isValid}>
          {isLastStep ? 'Finish' : 'Next'}
        </button>
      </div>
    </div>
  );
};

export { StepWizard };
