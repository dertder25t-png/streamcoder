import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface TabPanelProps {
  value: string;
}

const TabPanel: React.FC<TabPanelProps> = ({ value, children }) => {
  return (
    <div role="tabpanel" id={`tabpanel-${value}`} aria-labelledby={`tab-${value}`}>
      {children}
    </div>
  );
};

export { TabPanel };

interface TabProps {
  value: string;
  disabled?: boolean;
}

const Tab = forwardRef<HTMLButtonElement, TabProps>(({ value, disabled = false, children }, ref) => {
  const [isActive, setIsActive] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => tabRef.current?.focus(),
  }));

  useEffect(() => {
    setIsActive(value === activeTab);
  }, [value, activeTab]);

  const handleClick = () => {
    if (!disabled) {
      setActiveTab(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowRight':
        handleNextTab();
        break;
      case 'ArrowLeft':
        handlePrevTab();
        break;
      case 'Home':
        handleFirstTab();
        break;
      case 'End':
        handleLastTab();
        break;
      default:
        break;
    }
  };

  const handleNextTab = () => {
    const enabledTabs = Array.from(tabsRef.current!.children).filter((tab: HTMLElement) => !tab.getAttribute('disabled'));
    const currentIndex = Array.from(enabledTabs).indexOf(tabRef.current!);
    const nextIndex = (currentIndex + 1) % enabledTabs.length;
    const nextTab = enabledTabs[nextIndex] as HTMLElement;
    setActiveTab(nextTab.getAttribute('value') as string);
    nextTab.focus();
  };

  const handlePrevTab = () => {
    const enabledTabs = Array.from(tabsRef.current!.children).filter((tab: HTMLElement) => !tab.getAttribute('disabled'));
    const currentIndex = Array.from(enabledTabs).indexOf(tabRef.current!);
    const prevIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
    const prevTab = enabledTabs[prevIndex] as HTMLElement;
    setActiveTab(prevTab.getAttribute('value') as string);
    prevTab.focus();
  };

  const handleFirstTab = () => {
    const firstTab = Array.from(tabsRef.current!.children).find((tab: HTMLElement) => !tab.getAttribute('disabled')) as HTMLElement;
    setActiveTab(firstTab.getAttribute('value') as string);
    firstTab.focus();
  };

  const handleLastTab = () => {
    const lastTab = Array.from(tabsRef.current!.children).slice(-1).find((tab: HTMLElement) => !tab.getAttribute('disabled')) as HTMLElement;
    setActiveTab(lastTab.getAttribute('value') as string);
    lastTab.focus();
  };

  return (
    <button
      role="tab"
      id={`tab-${value}`}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      ref={tabRef}
    >
      {children}
    </button>
  );
});

export { Tab };

interface TabListProps {
  'aria-label': string;
}

const TabList = forwardRef<HTMLDivElement, TabListProps>(({ 'aria-label': ariaLabel }, ref) => {
  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

export { TabList };

interface TabsProps {
  defaultValue: string;
  children: React.ReactNode;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>(({ defaultValue, children }, ref) => {
  const tabsRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState(defaultValue);

  return (
    <div ref={ref}>
      <TabList 'aria-label="demo"' ref={tabsRef}>
        {children}
      </TabList>
      {children}
    </div>
  );
});

export { Tabs };
