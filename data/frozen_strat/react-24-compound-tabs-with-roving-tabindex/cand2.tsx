import React, { useState, useRef, useEffect, forwardRef, Ref } from 'react';

interface TabsProps {
  defaultValue?: string;
  children: React.ReactNode;
}

interface TabListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  disabled?: boolean;
}

interface TabPanelProps {
  value: string;
  children: React.ReactNode;
}

const Tabs = forwardRef<HTMLDivElement, TabsProps>((props, ref) => {
  const { defaultValue, children, ...rest } = props;
  const [activeTab, setActiveTab] = useState(defaultValue || '');
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    const tabs = Object.values(tabRefs.current).filter(Boolean);
    let index = tabs.indexOf(tabRefs.current[value]!);

    if (event.key === 'ArrowRight') {
      index = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      index = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      index = 0;
    } else if (event.key === 'End') {
      index = tabs.length - 1;
    }

    while (index >= 0 && index < tabs.length && tabs[index]!.disabled) {
      index = (event.key === 'ArrowRight' ? index + 1 : index - 1 + tabs.length) % tabs.length;
    }

    if (index >= 0 && index < tabs.length) {
      setActiveTab(tabs[index]!.value);
      tabs[index]!.focus();
    }
  };

  useEffect(() => {
    const handleTabChange = () => {
      setActiveTab(tabRefs.current[activeTab]?.value || '');
    };

    Object.values(tabRefs.current).forEach((tab, index) => {
      if (tab) {
        tab.addEventListener('click', handleTabChange);
        tab.addEventListener('keydown', (event) => handleKeyDown(event, tab.value));
      }
    });

    return () => {
      Object.values(tabRefs.current).forEach((tab) => {
        if (tab) {
          tab.removeEventListener('click', handleTabChange);
          tab.removeEventListener('keydown', (event) => handleKeyDown(event, tab.value));
        }
      });
    };
  }, [activeTab]);

  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, TabListProps>((props, ref) => {
  const { children, ...rest } = props;

  return (
    <div role="tablist" ref={ref} {...rest}>
      {children}
    </div>
  );
});

const Tab = forwardRef<HTMLButtonElement, TabProps>((props, ref) => {
  const { value, disabled, children, ...rest } = props;
  const [isActive, setIsActive] = useState(value === (props['data-active'] as string));
  const tabIndex = isActive ? 0 : -1;

  const handleClick = () => {
    if (!disabled) {
      setIsActive(true);
      props['data-active'] = value;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      handleClick();
    }
  };

  useEffect(() => {
    setIsActive(value === (props['data-active'] as string));
  }, [value, props['data-active']]);

  return (
    <button
      ref={(el) => (tabRefs.current[value] = el)}
      role="tab"
      tabIndex={tabIndex}
      aria-selected={isActive}
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>((props, ref) => {
  const { value, children, ...rest } = props;

  return (
    <div
      role="tabpanel"
      ref={ref}
      id={value}
      aria-labelledby={value}
      aria-controls={value}
      hidden={value !== props['data-active']}
      {...rest}
    >
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
