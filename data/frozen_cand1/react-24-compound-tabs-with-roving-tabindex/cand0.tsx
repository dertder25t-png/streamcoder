import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

// Tricky edge cases:
// - Wrapping around when moving focus with arrow keys
// - Skipping disabled tabs when moving focus with arrow keys
// - Jumping to the first and last enabled tabs with Home and End
// - Ensuring only the active tab has tabIndex={0}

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
  const panelRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    setActiveTab(defaultValue || '');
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
  const tabRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    tabRefs.current[value] = tabRef.current;
    panelRefs.current[value] = panelRef.current;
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
      aria-selected={activeTab === value}
      tabIndex={activeTab === value ? 0 : -1}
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
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    panelRefs.current[value] = panelRef.current;
  }, [value]);

  return (
    <div
      role="tabpanel"
      id={value}
      aria-labelledby={value}
      aria-controls={value}
      ref={panelRef}
      hidden={activeTab !== value}
    >
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
