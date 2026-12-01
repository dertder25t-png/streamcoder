import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface TabsProps {
  defaultValue?: string;
  children: React.ReactNode;
}

interface TabListProps {
  'aria-label': string;
  children: React.ReactNode;
}

interface TabProps {
  value: string;
  disabled?: boolean;
  children: React.ReactNode;
}

interface TabPanelProps {
  value: string;
  children: React.ReactNode;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>(({ defaultValue, children }, ref) => {
  const [activeTab, setActiveTab] = useState(defaultValue || '');
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    if (defaultValue) {
      setActiveTab(defaultValue);
    }
  }, [defaultValue]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const tabs = Object.values(tabRefs.current).filter(tab => tab && !tab.disabled);
    const currentIndex = tabs.findIndex(tab => tab && tab.value === value);
    let newIndex = currentIndex;

    switch (event.key) {
      case 'ArrowRight':
        newIndex = (currentIndex + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    const nextTab = tabs[newIndex];
    if (nextTab) {
      nextTab.focus();
      setActiveTab(nextTab.value);
    }
  };

  useImperativeHandle(ref, () => ({
    focusTab: (value: string) => {
      const tab = tabRefs.current[value];
      if (tab) {
        tab.focus();
        setActiveTab(value);
      }
    }
  }));

  return (
    <div ref={ref}>
      {children}
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, TabListProps>(({ 'aria-label': ariaLabel, children }, ref) => {
  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

const Tab = forwardRef<HTMLButtonElement, TabProps>(({ value, disabled = false, children }, ref) => {
  const isActive = value === activeTab;
  const tabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    tabRefs.current[value] = tabRef.current;
  }, [value]);

  const handleClick = () => {
    if (!disabled) {
      setActiveTab(value);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    handleKeyDown(event, value);
  };

  return (
    <button
      role="tab"
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      id={`tab-${value}`}
      aria-controls={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      ref={tabRef}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(({ value, children }, ref) => {
  const isActive = value === activeTab;

  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      ref={ref}
      hidden={!isActive}
    >
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
