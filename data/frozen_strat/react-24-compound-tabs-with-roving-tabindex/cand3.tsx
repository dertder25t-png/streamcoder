import React, { useState, useRef, useEffect, forwardRef, ReactNode } from 'react';

interface Tab {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

interface TabPanel {
  value: string;
  children: ReactNode;
}

interface TabsProps {
  defaultValue: string;
  children: ReactNode;
}

interface TabListProps {
  'aria-label': string;
  children: ReactNode;
}

const useTabs = (initialValue: string) => {
  const [activeTab, setActiveTab] = useState(initialValue);
  const tabsRef = useRef<{ [key: string]: HTMLButtonElement }>({});
  const panelsRef = useRef<{ [key: string]: HTMLDivElement }>({});

  useEffect(() => {
    setActiveTab(initialValue);
  }, [initialValue]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const isDisabled = event.currentTarget.disabled;
    if (isDisabled) return;

    const keys = Object.keys(tabsRef.current).map(key => key);
    const index = keys.indexOf(value);
    let newIndex = index;

    switch (event.key) {
      case 'ArrowRight':
        newIndex = (index + 1) % keys.length;
        break;
      case 'ArrowLeft':
        newIndex = (index - 1 + keys.length) % keys.length;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = keys.length - 1;
        break;
      default:
        return;
    }

    const nextValue = keys[newIndex];
    if (tabsRef.current[nextValue] && !tabsRef.current[nextValue].disabled) {
      setActiveTab(nextValue);
      tabsRef.current[nextValue].focus();
    }
  };

  return {
    activeTab,
    setActiveTab,
    tabsRef,
    panelsRef,
    handleKeyDown,
  };
};

const Tabs = forwardRef<HTMLDivElement, TabsProps>(({ defaultValue, children }, ref) => {
  return (
    <div ref={ref}>
      {children}
      <div role="tabpanel" hidden />
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, TabListProps>(({ 'aria-label': ariaLabel, children }, ref) => {
  return (
    <div ref={ref} role="tablist" aria-label={ariaLabel}>
      {children}
    </div>
  );
});

const Tab = forwardRef<HTMLButtonElement, TabProps>(({ value, disabled = false, children }, ref) => {
  const { activeTab, setActiveTab, tabsRef, handleKeyDown } = useTabs(value);

  return (
    <button
      ref={el => {
        tabsRef.current[value] = el;
      }}
      role="tab"
      tabIndex={value === activeTab ? 0 : -1}
      aria-selected={value === activeTab}
      onClick={() => setActiveTab(value)}
      onKeyDown={(event) => handleKeyDown(event, value)}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(({ value, children }, ref) => {
  const { activeTab, panelsRef } = useTabs(value);

  return (
    <div
      ref={el => {
        panelsRef.current[value] = el;
      }}
      role="tabpanel"
      hidden={value !== activeTab}
      id={value}
      aria-labelledby={value}
    >
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
