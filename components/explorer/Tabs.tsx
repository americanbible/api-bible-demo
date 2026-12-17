"use client";

import { KeyboardEvent, ReactNode, useId, useRef, useState } from "react";

export type Tab = { id: string; label: string; content: ReactNode };

type TabsProps = {
  /** Names the set of tabs for screen readers */
  label: string;
  tabs: Tab[];
  /** Classes for the row of tab buttons */
  listClassName?: string;
  /** Classes for each tab button. `aria-selected:` variants style the current tab. */
  tabClassName?: string;
};

/**
 * Tabs that follow the WAI-ARIA tabs pattern: arrow keys, Home and End move between
 * tabs, and only the current tab is in the page's tab order.
 */
export const Tabs = ({
  label,
  tabs,
  listClassName = "",
  tabClassName = "",
}: TabsProps) => {
  const [selected, setSelected] = useState(tabs[0].id);
  //Falls back to the first tab if the selected one is no longer in the list
  const current = tabs.some((tab) => tab.id === selected)
    ? selected
    : tabs[0].id;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const idPrefix = useId();

  const select = (index: number) => {
    setSelected(tabs[index].id);
    buttons.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      select(next);
    }
  };

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className={`flex ${listClassName}`}
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(button) => {
              buttons.current[index] = button;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            aria-selected={tab.id === current}
            tabIndex={tab.id === current ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={tabClassName}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${idPrefix}-panel-${tab.id}`}
          aria-labelledby={`${idPrefix}-tab-${tab.id}`}
          //Lets keyboard users move from a tab to its panel, which may hold no focusable element
          tabIndex={0}
          hidden={tab.id !== current}
        >
          {tab.content}
        </div>
      ))}
    </>
  );
};
