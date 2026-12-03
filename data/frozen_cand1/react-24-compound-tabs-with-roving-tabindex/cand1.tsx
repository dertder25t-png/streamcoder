import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface TabsProps {
  defaultValue?: string;
  children: React.ReactNode;
  onChange?: (value: string) => void;
}

interface TabListProps {
  children: React.ReactNode;
  'aria-label': string;
}

interface TabProps {
  children: React.ReactNode;
  value: string;
  disabled?: boolean;
}

interface TabPanelProps {
  children: React.ReactNode;
  value: string;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>((props, ref) => {
  const { defaultValue, children, onChange } = props;
  const [activeTabValue, setActiveTabValue] = useState(defaultValue);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  useEffect(() => {
    if (activeTabValue) {
      const activeTab = tabRefs.current[activeTabValue];
      if (activeTab) {
        activeTab.focus();
      }
    }
  }, [activeTabValue]);

  const handleTabChange = (value: string) => {
    setActiveTabValue(value);
    onChange && onChange(value);
  };

  useImperativeHandle(ref, () => ({
    focusFirstEnabledTab: () => {
      const enabledTabs = Object.values(tabRefs.current).filter(tab => tab && !tab.disabled);
      if (enabledTabs.length > 0) {
        enabledTabs[0].focus();
      }
    }
  }));

  return (
    <div role="tablist" ref={ref}>
      {children}
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, TabListProps>((props, ref) => {
  const { children, 'aria-label': ariaLabel } = props;
  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

const Tab = forwardRef<HTMLButtonElement, TabProps>((props, ref) => {
  const { children, value, disabled } = props;
  const tabRef = useRef<HTMLButtonElement | null>(null);
  useImperativeHandle(ref, () => tabRef.current);

  const handleClick = () => {
    if (!disabled) {
      handleTabChange(value);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const enabledTabs = Object.values(tabRefs.current).filter(tab => tab && !tab.disabled);
    const currentIndex = enabledTabs.indexOf(tabRef.current!);

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % enabledTabs.length;
        enabledTabs[nextIndex].focus();
        handleTabChange(enabledTabs[nextIndex].value);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        const prevIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length;
        enabledTabs[prevIndex].focus();
        handleTabChange(enabledTabs[prevIndex].value);
        break;
      case 'Home':
        event.preventDefault();
        enabledTabs[0].focus();
        handleTabChange(enabledTabs[0].value);
        break;
      case 'End':
        event.preventDefault();
        enabledTabs[enabledTabs.length - 1].focus();
        handleTabChange(enabledTabs[enabledTabs.length - 1].value);
        break;
      default:
        break;
    }
  };

  const isActive = activeTabValue === value;
  const tabIndex = isActive ? 0 : -1;

  useEffect(() => {
    tabRefs.current[value] = tabRef.current;
  }, [value]);

  return (
    <button
      role="tab"
      aria-selected={isActive}
      tabIndex={tabIndex}
      value={value}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      ref={tabRef}
      disabled={disabled}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>((props, ref) => {
  const { children, value } = props;
  const isActive = activeTabValue === value;

  if (!isActive) {
    return null;
  }

  return (
    <div role="tabpanel" id={value} aria-labelledby={value} ref={ref}>
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
