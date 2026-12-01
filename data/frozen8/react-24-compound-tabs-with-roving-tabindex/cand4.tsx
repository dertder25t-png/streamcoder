import React, { forwardRef, useState, useRef, useEffect, useCallback } from 'react';

export const Tabs = forwardRef<HTMLDivElement, { defaultValue: string }>((props, ref) => {
  const { defaultValue, children } = props;
  const [activeTab, setActiveTab] = useState(defaultValue);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const tabs = Object.values(tabRefs.current).filter(tab => tab !== null);
    const index = tabs.findIndex(tab => tab.value === activeTab);

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        setActiveTab(tabs[(index + 1) % tabs.length].value);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        setActiveTab(tabs[(index - 1 + tabs.length) % tabs.length].value);
        break;
      case 'Home':
        event.preventDefault();
        setActiveTab(tabs.find(tab => !tab.disabled)?.value || activeTab);
        break;
      case 'End':
        event.preventDefault();
        setActiveTab(tabs.find(tab => !tab.disabled)?.value || activeTab);
        break;
      default:
        break;
    }
  }, [activeTab, tabRefs]);

  useEffect(() => {
    if (tabRefs.current[activeTab]) {
      tabRefs.current[activeTab]?.focus();
    }
  }, [activeTab]);

  return (
    <div ref={ref}>
      {children}
    </div>
  );
});

export const TabList = forwardRef<HTMLDivElement, { 'aria-label': string }>(({ 'aria-label': ariaLabel, children }, ref) => {
  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

export const Tab = forwardRef<HTMLButtonElement, { value: string, disabled?: boolean }>((props, ref) => {
  const { value, disabled = false, children } = props;
  const [isActive, setIsActive] = useState(value === activeTab);
  const tabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    tabRefs.current[value] = tabRef.current;
  }, [value, tabRef]);

  useEffect(() => {
    setIsActive(value === activeTab);
  }, [value, activeTab]);

  const handleClick = useCallback(() => {
    if (!disabled) {
      setActiveTab(value);
    }
  }, [value, disabled]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLButtonElement>) => {
    handleKeyDown(event, value);
  }, [value, handleKeyDown]);

  return (
    <button
      role="tab"
      id={`tab-${value}`}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      ref={ref}
    >
      {children}
    </button>
  );
});

export const TabPanel = forwardRef<HTMLDivElement, { value: string }>(({ value, children }, ref) => {
  const [isActive, setIsActive] = useState(value === activeTab);

  useEffect(() => {
    setIsActive(value === activeTab);
  }, [value, activeTab]);

  return (
    isActive && (
      <div
        role="tabpanel"
        id={`panel-${value}`}
        aria-labelledby={`tab-${value}`}
        ref={ref}
      >
        {children}
      </div>
    )
  );
});
