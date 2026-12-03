import React, { useState } from 'react';

// StepWizard component with named exports
export const StepWizard: React.FC<{ steps: Step[], onComplete: () => void }> = ({ steps, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  // Helper function to handle step navigation
  const navigateToStep = (step: number) => {
    if (step >= 0 && step <= steps.length - 1) {
      setCurrentStep(step);
    }
  };

  // Helper function to handle next step navigation
  const handleNext = () => {
    if (steps[currentStep]?.isValid !== false) {
      navigateToStep(currentStep + 1);
    }
  };

  // Helper function to handle back step navigation
  const handleBack = () => {
    navigateToStep(currentStep - 1);
  };

  // Helper function to handle finish button click
  const handleFinish = () => {
    if (steps[currentStep]?.isValid !== false) {
      onComplete();
    }
  };

  return (
    <div>
      <div>
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => navigateToStep(index)}
            disabled={index !== currentStep}
          >
            {step.title}
          </button>
        ))}
      </div>
      <div>
        {steps[currentStep].content}
      </div>
      <div>
        <button onClick={handleBack} disabled={currentStep === 0}>Back</button>
        <button onClick={handleNext} disabled={steps[currentStep]?.isValid === false}>Next</button>
      </div>
      {currentStep === steps.length - 1 && (
        <button onClick={handleFinish}>Finish</button>
      )}
    </div>
  );
};

// Step type definition
export interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
  isValid?: boolean;
}
