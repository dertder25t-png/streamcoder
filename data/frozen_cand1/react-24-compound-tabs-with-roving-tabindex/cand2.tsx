import React, { useState, useRef, useEffect, forwardRef, Ref } from 'react';

// Tricky edge cases:
// - Wrapping focus when reaching the last tab
// - Skipping disabled tabs during focus and selection
// - Jumping to the first and last enabled tabs with Home and End
// - Ensuring only the active tab has tabIndex={0}

interface TabsProps {
  defaultValue: string;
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

const Tabs: React.FC<TabsProps> = ({ defaultValue, children }) => {
  const [activeTab, setActiveTab] = useState(defaultValue);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const panelRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    setActiveTab(defaultValue);
  }, [defaultValue]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, value: string) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (keys.includes(event.key)) {
      event.preventDefault();
      const tabs = Object.keys(tabRefs.current).map(key => tabRefs.current[key]);
      const currentIndex = tabs.findIndex(tab => tab && tab.value === value);
      let nextIndex = currentIndex;

      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = tabs.findIndex(tab => tab && !tab.disabled);
      } else if (event.key === 'End') {
        nextIndex = tabs.findIndex(tab => tab && !tab.disabled, tabs.length - 1);
      }

      while (tabs[nextIndex]?.disabled) {
        nextIndex = (nextIndex + 1) % tabs.length;
      }

      setActiveTab(tabs[nextIndex]?.value || value);
      tabs[nextIndex]?.focus();
    }
  };

  return (
    <div>
      <TabList 'aria-label="demo"'>
        {React.Children.map(children, (child, index) => {
          if (React.isValidElement(child) && child.type === Tab) {
            const { value, disabled, children } = child.props;
            return (
              <Tab
                value={value}
                disabled={disabled}
                onKeyDown={(event) => handleKeyDown(event, value)}
                ref={(el) => (tabRefs.current[value] = el)}
              >
                {children}
              </Tab>
            );
          }
          return child;
        })}
      </TabList>
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child) && child.type === TabPanel) {
          const { value, children } = child.props;
          return (
            <TabPanel
              value={value}
              ref={(el) => (panelRefs.current[value] = el)}
            >
              {activeTab === value && children}
            </TabPanel>
          );
        }
        return child;
      })}
    </div>
  );
};

const TabList: React.FC<TabListProps> = forwardRef(
  ({ 'aria-label': ariaLabel, children }, ref) => (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  )
);

const Tab: React.FC<TabProps> = forwardRef(
  ({ value, disabled, children, onKeyDown }, ref) => {
    const isActive = value === activeTab;
    const tabIndex = isActive ? 0 : -1;

    useEffect(() => {
      if (isActive && ref) {
        (ref as HTMLButtonElement).focus();
      }
    }, [isActive, ref]);

    return (
      <button
        role="tab"
        aria-selected={isActive ? 'true' : 'false'}
        tabIndex={tabIndex}
        aria-controls={value}
        aria-labelledby={value}
        onClick={() => setActiveTab(value)}
        onKeyDown={onKeyDown}
        ref={ref}
        disabled={disabled}
      >
        {children}
      </button>
    );
  }
);

const TabPanel: React.FC<TabPanelProps> = forwardRef(
  ({ value, children }, ref) => {
    const isActive = value === activeTab;
    return (
      <div
        role="tabpanel"
        aria-labelledby={value}
        id={value}
        ref={ref}
        hidden={!isActive}
      >
        {children}
      </div>
    );
  }
);

export { Tabs, TabList, Tab, TabPanel };
