import { useRef } from "react";

export function usePopupFocus() {
  const applied = useRef(false);
  return {
    markApplied: () => {
      applied.current = true;
    },
    onCloseAutoFocus: (event: Event) => {
      if (applied.current) event.preventDefault();
      applied.current = false;
    },
  };
}
