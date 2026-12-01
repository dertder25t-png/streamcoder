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
  const [activeStep, setActiveStep] = useState(0);

  const handleNext = () => {
    if (activeStep < steps.length - 1 && (steps[activeStep].isValid ?? true)) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleFinish = () => {
    if (steps[activeStep].isValid !== false) {
      onComplete();
    }
  };

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <button
            key={step.id}
            disabled={index !== activeStep}
            onClick={() => setActiveStep(index)}
          >
            {step.title}
          </button>
        ))}
      </div>
      <div>
        {steps[activeStep].content}
      </div>
      <div>
        <button onClick={handleBack} disabled={activeStep === 0}>
          Back
        </button>
        <button onClick={handleNext} disabled={steps[activeStep].isValid === false}>
          Next
        </button>
        {activeStep === steps.length - 1 && (
          <button onClick={handleFinish}>
            Finish
          </button>
        )}
      </div>
    </div>
  );
};

export { StepWizard };
