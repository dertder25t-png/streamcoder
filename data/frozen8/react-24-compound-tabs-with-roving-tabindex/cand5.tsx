import React, { useState, useRef, forwardRef, useEffect } from 'react';

const Tabs = forwardRef<HTMLDivElement, { defaultValue: string, children: React.ReactNode }>(({ defaultValue, children }, ref) => {
  const [activeTab, setActiveTab] = useState(defaultValue);
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tabListRef.current) {
      const tabElements = tabListRef.current.querySelectorAll('button[role="tab"]');
      const index = Array.from(tabElements).findIndex(tab => tab.getAttribute('aria-selected') === 'true');
      if (index !== -1) {
        tabElements[index].focus();
      }
    }
  }, []);

  return (
    <div ref={ref}>
      {children}
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, { children: React.ReactNode, 'aria-label': string }>(({ children, 'aria-label': ariaLabel }, ref) => (
  <div ref={ref} role="tablist" aria-label={ariaLabel}>
    {children}
  </div>
));

const Tab = forwardRef<HTMLButtonElement, { value: string, disabled?: boolean, children: React.ReactNode }>(({ value, disabled = false, children }, ref) => {
  const tabRef = useRef<HTMLButtonElement>(null);
  const isActive = value === activeTab;

  useEffect(() => {
    if (isActive && tabRef.current) {
      tabRef.current.focus();
    }
  }, [isActive]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const tabElements = tabRef.current?.closest('[role="tablist"]')?.querySelectorAll('button[role="tab"]');
      if (tabElements) {
        const index = Array.from(tabElements).findIndex(tab => tab === tabRef.current);
        let newIndex = index;

        if (event.key === 'ArrowRight') {
          newIndex = (index + 1) % tabElements.length;
        } else if (event.key === 'ArrowLeft') {
          newIndex = (index - 1 + tabElements.length) % tabElements.length;
        } else if (event.key === 'Home') {
          newIndex = Array.from(tabElements).findIndex(tab => !tab.disabled);
        } else if (event.key === 'End') {
          newIndex = Array.from(tabElements).reduce((lastIndex, tab, currentIndex) => (!tab.disabled ? currentIndex : lastIndex), 0);
        }

        const nextTab = tabElements[newIndex];
        if (nextTab && !nextTab.disabled) {
          nextTab.focus();
          setActiveTab(nextTab.getAttribute('value')!);
        }
      }
    }
  };

  return (
    <button
      ref={ref || tabRef}
      role="tab"
      tabIndex={isActive ? 0 : -1}
      aria-selected={isActive ? 'true' : 'false'}
      disabled={disabled}
      aria-controls={`${value}-panel`}
      aria-labelledby={`${value}-tab`}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, { value: string, children: React.ReactNode }>(({ value, children }, ref) => {
  const isActive = value === activeTab;

  return (
    <div
      ref={ref}
      role="tabpanel"
      tabIndex={isActive ? 0 : -1}
      id={`${value}-panel`}
      aria-labelledby={`${value}-tab`}
      aria-controls={`${value}-panel`}
    >
      {isActive && children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
