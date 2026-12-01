import * as React from 'react';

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
  const [activeTab, setActiveTab] = React.useState(defaultValue);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const index = tabs.indexOf(event.currentTarget);
    let nextIndex = index;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    const nextTab = tabs[nextIndex];
    if (!nextTab.disabled) {
      nextTab.focus();
      setActiveTab(nextTab.value);
    }
  };

  return (
    <div>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === TabList) {
          return React.cloneElement(child, {
            'aria-label': child.props['aria-label'],
          });
        }
        return child;
      })}
      <div>
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child) && child.type === TabPanel) {
            return child.props.value === activeTab ? (
              React.cloneElement(child, {
                role: 'tabpanel',
                id: `tab-panel-${child.props.value}`,
                'aria-labelledby': `tab-${child.props.value}`,
              })
            ) : null;
          }
          return child;
        })}
      </div>
    </div>
  );
};

const TabList: React.FC<TabListProps> = ({ 'aria-label': ariaLabel, children }) => {
  return (
    <div role="tablist" aria-label={ariaLabel}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === Tab) {
          return child;
        }
        return null;
      })}
    </div>
  );
};

const Tab: React.FC<TabProps> = ({ value, disabled, children }) => {
  const id = `tab-${value}`;
  const panelId = `tab-panel-${value}`;
  const isActive = value === (document.querySelector('[role="tab"]:focus') as HTMLButtonElement)?.value;

  const handleClick = () => {
    if (!disabled) {
      setActiveTab(value);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      handleClick();
    }
  };

  return (
    <button
      role="tab"
      id={id}
      tabIndex={isActive ? 0 : -1}
      aria-selected={isActive}
      aria-controls={panelId}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

const TabPanel: React.FC<TabPanelProps> = ({ value, children }) => {
  return <div>{children}</div>;
};

export { Tabs, TabList, Tab, TabPanel };
