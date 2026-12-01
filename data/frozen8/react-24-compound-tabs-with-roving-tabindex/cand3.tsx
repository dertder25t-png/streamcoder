import React, { useState, useRef, useEffect, forwardRef, useRefCallback } from 'react';

interface Tab {
  value: string;
  disabled?: boolean;
  children: React.ReactNode;
}

interface TabPanel {
  value: string;
  children: React.ReactNode;
}

interface TabsProps {
  defaultValue: string;
  children: React.ReactNode;
}

interface TabListProps {
  'aria-label': string;
  children: React.ReactNode;
}

const useTabs = (initialValue: string) => {
  const [activeValue, setActiveValue] = useState(initialValue);
  const [tabs, setTabs] = useState<Tab[]>([]);

  useEffect(() => {
    const activeTab = tabs.find(tab => tab.value === activeValue);
    if (!activeTab || activeTab.disabled) {
      const firstEnabledTab = tabs.find(tab => !tab.disabled);
      setActiveValue(firstEnabledTab?.value || initialValue);
    }
  }, [tabs, activeValue, initialValue]);

  const registerTab = (tab: Tab) => {
    setTabs(prevTabs => [...prevTabs, tab]);
  };

  const unregisterTab = (tab: Tab) => {
    setTabs(prevTabs => prevTabs.filter(t => t !== tab));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : -1;
    const index = tabs.findIndex(tab => tab.value === value);
    const newIndex = (index + direction + tabs.length) % tabs.length;

    while (tabs[newIndex].disabled) {
      newIndex = (newIndex + direction + tabs.length) % tabs.length;
    }

    setActiveValue(tabs[newIndex].value);
    event.preventDefault();
  };

  return {
    activeValue,
    setActiveValue,
    registerTab,
    unregisterTab,
    handleKeyDown,
  };
};

const TabList = forwardRef<HTMLDivElement, TabListProps>(({ 'aria-label': ariaLabel, children }, ref) => {
  return <div role="tablist" ref={ref} aria-label={ariaLabel}>{children}</div>;
});

const Tab = forwardRef<HTMLButtonElement, TabProps>(({ value, disabled, children, onClick }, ref) => {
  const { activeValue, setActiveValue, registerTab, unregisterTab, handleKeyDown } = useTabs(value);
  const isActive = value === activeValue;
  const tabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    registerTab({ value, disabled });
    return () => unregisterTab({ value, disabled });
  }, [registerTab, unregisterTab, value, disabled]);

  useEffect(() => {
    if (isActive) {
      tabRef.current?.focus();
    }
  }, [isActive]);

  return (
    <button
      role="tab"
      ref={mergeRefs(ref, tabRef)}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={() => onClick?.(value)}
      onKeyDown={(event) => handleKeyDown(event, value)}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

const TabPanel = ({ value, children }: TabPanelProps) => {
  const { activeValue } = useTabs(value);
  const isActive = value === activeValue;

  return (
    isActive && (
      <div role="tabpanel" id={value} aria-labelledby={value}>
        {children}
      </div>
    )
  );
};

const Tabs = ({ defaultValue, children }: TabsProps) => {
  return (
    <div>
      {children}
      <div id="tab-panels">
        {children}
      </div>
    </div>
  );
};

export { Tabs, TabList, Tab, TabPanel };
