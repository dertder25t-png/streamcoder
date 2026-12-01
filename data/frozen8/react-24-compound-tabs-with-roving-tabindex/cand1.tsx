import React, { forwardRef, useState, useRef, useEffect, createContext, useContext } from 'react';

type TabId = string;

interface TabsProps {
  defaultValue?: TabId;
  children: React.ReactNode;
}

interface TabListProps {
  'aria-label': string;
  children: React.ReactNode;
}

interface TabProps {
  value: TabId;
  disabled?: boolean;
  children: React.ReactNode;
}

interface TabPanelProps {
  value: TabId;
  children: React.ReactNode;
}

const TabContext = createContext<{ selectedId: TabId; onSelect: (id: TabId) => void } | null>(null);

const Tabs = forwardRef<HTMLDivElement, TabsProps>((props, ref) => {
  const { defaultValue = 'one', children } = props;
  const [selectedId, setSelectedId] = useState<TabId>(defaultValue);

  return (
    <div ref={ref}>
      <TabContext.Provider value={{ selectedId, onSelect: setSelectedId }}>
        {children}
      </TabContext.Provider>
    </div>
  );
});

const TabList = forwardRef<HTMLDivElement, TabListProps>((props, ref) => {
  const { 'aria-label': ariaLabel, children } = props;
  return (
    <div role="tablist" aria-label={ariaLabel} ref={ref}>
      {children}
    </div>
  );
});

const Tab = forwardRef<HTMLButtonElement, TabProps>((props, ref) => {
  const { value, disabled = false, children } = props;
  const tabRef = useRef<HTMLButtonElement | null>(null);
  const { selectedId, onSelect } = useContext(TabContext)!;

  useEffect(() => {
    if (tabRef.current && selectedId === value) {
      tabRef.current.focus();
    }
  }, [selectedId, value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('button[role="tab"]'));
    const currentIndex = tabs.findIndex((tab) => tab.value === value);
    const nextIndex = (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;

    if (tabs[nextIndex].disabled) {
      if (event.key === 'ArrowRight') {
        for (let i = nextIndex + 1; i < tabs.length; i++) {
          if (!tabs[i].disabled) {
            onSelect(tabs[i].value);
            return;
          }
        }
      } else {
        for (let i = nextIndex - 1; i >= 0; i--) {
          if (!tabs[i].disabled) {
            onSelect(tabs[i].value);
            return;
          }
        }
      }
    } else {
      onSelect(tabs[nextIndex].value);
    }
  };

  return (
    <button
      role="tab"
      tabIndex={selectedId === value ? 0 : -1}
      value={value}
      disabled={disabled}
      ref={(el) => {
        tabRef.current = el;
        ref?.(el);
      }}
      aria-selected={selectedId === value}
      aria-controls={`${value}-panel`}
      onClick={() => onSelect(value)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
});

const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>((props, ref) => {
  const { value, children } = props;
  const { selectedId } = useContext(TabContext)!;

  if (selectedId !== value) return null;

  return (
    <div
      role="tabpanel"
      id={`${value}-panel`}
      aria-labelledby={`${value}-tab`}
      ref={ref}
    >
      {children}
    </div>
  );
});

export { Tabs, TabList, Tab, TabPanel };
