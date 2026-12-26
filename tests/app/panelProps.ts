import { isValidElement, ReactNode } from "react";
import { RequestPanel } from "@/components/explorer/RequestPanel";

/**
 * The props of the first `component` in a page's output. Only the page's own function
 * runs: the components it returns aren't rendered, but their props are already set.
 */
export function propsOf<Props>(
  node: ReactNode,
  component: (props: Props) => unknown,
): Props | undefined {
  if (Array.isArray(node)) {
    return node.map((child) => propsOf(child, component)).find(Boolean);
  }
  if (!isValidElement<Record<string, unknown>>(node)) {
    return undefined;
  }
  if (node.type === (component as unknown)) {
    return node.props as Props;
  }
  return Object.values(node.props)
    .map((prop) => propsOf(prop as ReactNode, component))
    .find(Boolean);
}

/**
 * The props of the RequestPanel in a page's output
 */
export const panelProps = (node: ReactNode) => propsOf(node, RequestPanel);
