import React, { useState, useRef, useEffect, forwardRef, Fragment, ReactNode } from 'react';

// Tricky edge cases:
// 1. Wrapping focus and selection around the list of tabs.
// 2. Skipping disabled tabs during focus and selection.
// 3. Handling Home and End keys to jump to the first and last enabled tab.
// 4. Ensuring only the active tab has tabIndex={0} while others have tabIndex={-1}.
// 5. Correctly managing the active state across tab changes.

interface TabsProps {
  defaultValue?: string;
  children?: ReactNode;
}

const Tabs = ({ defaultValue = 'one', children }: TabsProps) => {
  const [activeTab, setActiveTab] = useState<string>(defaultValue);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    setActiveTab(defaultValue);
  }, [defaultValue]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <Fragment>
      <TabList activeTab={activeTab} onTabChange={handleTabChange}>
        {children}
      </TabList>
      <TabPanel activeTab={activeTab}>{children}</TabPanel>
    </Fragment>
  );
};

interface TabListProps {
  activeTab: string;
  onTabChange: (value: string) => void;
  children?: ReactNode;
  'aria-label'?: string;
}

const TabList = forwardRef<HTMLDivElement, TabListProps>(({ activeTab, onTabChange, 'aria-label': ariaLabel, children }, ref) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const target = event.target as HTMLButtonElement;
    const tabs = Array.from(ref.current!.querySelectorAll('button[role="tab"]'));
    const currentIndex = tabs.findIndex(tab => tab === target);

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const nextIndex = (currentIndex + 1) % tabs.length;
      while (tabs[nextIndex].hasAttribute('disabled')) {
        nextIndex = (nextIndex + 1) % tabs.length;
      }
      tabs[nextIndex]?.focus();
      onTabChange((tabs[nextIndex] as HTMLButtonElement).value);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      while (tabs[prevIndex].hasAttribute('disabled')) {
        prevIndex = (prevIndex - 1 + tabs.length) % tabs.length;
      }
      tabs[prevIndex]?.focus();
      onTabChange((tabs[prevIndex] as HTMLButtonElement).value);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const firstEnabledIndex = tabs.findIndex(tab => !tab.hasAttribute('disabled'));
      tabs[firstEnabledIndex]?.focus();
      onTabChange((tabs[firstEnabledIndex] as HTMLButtonElement).value);
    } else if (event.key === 'End') {
      event.preventDefault();
      const lastEnabledIndex = tabs.findIndex((tab, index) => index === tabs.length - 1 || tabs[index + 1].hasAttribute('disabled'));
      tabs[lastEnabledIndex]?.focus();
      onTabChange((tabs[lastEnabledIndex] as HTMLButtonElement).value);
    }
  };

  return (
    <div role="tablist" ref={ref} aria-label={ariaLabel}>
      {children}
    </div>
  );
});

interface TabProps {
  value: string;
  children?: ReactNode;
  disabled?: boolean;
}

const Tab = forwardRef<HTMLButtonElement, TabProps>(({ value, children, disabled = false }, ref) => {
  const tabId = `tab-${value}`;
  const panelId = `panel-${value}`;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      (event.target as HTMLButtonElement).click();
    }
  };

  return (
    <button
      role="tab"
      id={tabId}
      ref={ref}
      tabIndex={disabled ? -1 : 0}
      aria-selected={value === activeTab}
      aria-controls={panelId}
      onKeyDown={handleKeyDown}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

interface TabPanelProps {
  activeTab: string;
  children?: ReactNode;
}

const TabPanel = ({ activeTab, children }: TabPanelProps) => {
  const panelId = `panel-${activeTab}`;
  const tabId = `tab-${activeTab}`;

  return (
    <div
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      hidden={activeTab !== tabId.replace('tab-', '')}
    >
      {children}
    </div>
  );
};

export { Tabs, TabList, Tab, TabPanel };
