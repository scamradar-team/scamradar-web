import { useState } from 'react';

export function useCursorPage() {
  const [cursors, setCursors] = useState<Array<string | undefined>>([undefined]);
  const after = cursors[cursors.length - 1];
  return {
    page: { first: 20, ...(after ? { after } : {}) },
    canPrevious: cursors.length > 1,
    next: (cursor: string | null) => { if (cursor) setCursors((current) => [...current, cursor]); },
    previous: () => setCursors((current) => current.length > 1 ? current.slice(0, -1) : current),
    reset: () => setCursors([undefined]),
  };
}
