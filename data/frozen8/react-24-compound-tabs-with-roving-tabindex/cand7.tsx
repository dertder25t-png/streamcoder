import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle, ReactNode, Ref } from 'react';

interface TabProps {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

const Tab = forwardRef<HTMLButtonElement, TabProps>((props, ref) => {
  const { value, disabled = false, children } = props;
  const tabRef = useRef<HTMLButtonElement>(null);
  const [isActive, setIsActive] = useState(false);

  useImperativeHandle(ref, () => ({
    focus: () => tabRef.current?.focus(),
    select: () => setIsActive(true),
  }));

  useEffect(() => {
    if (isActive) {
      tabRef.current?.focus();
    }
  }, [isActive]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const nextTab = document.querySelector(`button[data-tab-value]:not([disabled]):not(:focus)`) as HTMLButtonElement | null;
      nextTab?.focus();
      nextTab?.select();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prevTab = document.querySelector(`button[data-tab-value]:not([disabled]):not(:focus)`) as HTMLButtonElement | null;
      prevTab?.focus();
      prevTab?.select();
    } else if (event.key === 'Home') {
      event.preventDefault();
      const firstTab = document.querySelector(`button[data-tab-value]:not([disabled])`) as HTMLButtonElement | null;
      firstTab?.focus();
      firstTab?.select();
    } else if (event.key === 'End') {
      event.preventDefault();
      const lastTab = document.querySelector(`button[data-tab-value]:not([disabled]):last-child`) as HTMLButtonElement | null;
      lastTab?.focus();
      lastTab?.select();
    }
  };

  return (
    <button
      data-tab-value={value}
      ref={tabRef}
      role="tab"
      tabIndex={isActive ? 0 : -1}
      aria-selected={isActive}
      disabled={disabled}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
});

interface TabListProps {
  children: ReactNode;
  'aria-label': string;
}

const TabList = forwardRef<HTMLDivElement, TabListProps>((props, ref) => {
  const { children, 'aria-label': ariaLabel } = props;

  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

interface TabPanelProps {
  value: string;
  children: ReactNode;
}

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>((props, ref) => {
  const { value, children } = props;
  const panelRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (isActive) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isActive]);

  return (
    <div
      ref={panelRef}
      role="tabpanel"
      id={value}
      aria-labelledby={value}
      aria-controls={value}
      hidden={!isActive}
    >
      {children}
    </div>
  );
});

interface TabsProps {
  defaultValue: string;
  children: ReactNode;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>((props, ref) => {
  const { defaultValue, children } = props;
  const [activeTab, setActiveTab] = useState(defaultValue);

  const handleTabChange = (newValue: string) => {
    setActiveTab(newValue);
  };

  return (
    <div ref={ref}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          const { type, props } = child;
          if (type === Tab) {
            return React.cloneElement(child, {
              ref: (el: HTMLButtonElement | null) => {
                if (el) {
                  el.addEventListener('click', () => handleTabChange(props.value));
                }
              },
            });
          } else if (type === TabPanel) {
            return React.cloneElement(child, {
              value: activeTab,
            });
          }
        }
        return child;
      })}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
