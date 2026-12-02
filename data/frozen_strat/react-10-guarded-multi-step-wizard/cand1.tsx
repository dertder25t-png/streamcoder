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

  const canGoBack = activeStepIndex > 0;
  const canGoNext = activeStepIndex < steps.length - 1 && steps[activeStepIndex].isValid !== false;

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
    if (steps[activeStepIndex].isValid !== false) {
      onComplete();
    }
  };

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <div key={step.id} style={{ display: index === activeStepIndex ? 'block' : 'none' }}>
            <h2>{step.title}</h2>
            <div>{step.content}</div>
          </div>
        ))}
      </div>
      <div>
        {canGoBack && <button onClick={handleBack}>Back</button>}
        {canGoNext && <button onClick={handleNext}>Next</button>}
        {activeStepIndex === steps.length - 1 && <button onClick={handleFinish}>Finish</button>}
      </div>
    </div>
  );
};

export { StepWizard };
