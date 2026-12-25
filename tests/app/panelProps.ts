import { ComponentProps, isValidElement, ReactNode } from "react";
import { RequestPanel } from "@/components/explorer/RequestPanel";

type PanelProps = ComponentProps<typeof RequestPanel>;

/**
 * The props of the RequestPanel in a page's output. Only the page's own function runs:
 * the components it returns aren't rendered, but their props are already set.
 */
export function panelProps(node: ReactNode): PanelProps | undefined {
  if (Array.isArray(node)) {
    return node.map(panelProps).find(Boolean);
  }
  if (!isValidElement<Record<string, unknown>>(node)) {
    return undefined;
  }
  if (node.type === RequestPanel) {
    return node.props as PanelProps;
  }
  return Object.values(node.props)
    .map((prop) => panelProps(prop as ReactNode))
    .find(Boolean);
}
