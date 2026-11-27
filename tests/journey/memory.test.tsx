import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { InvestigationMemoryProvider, useInvestigationMemory } from '../../src/features/investigations/InvestigationMemory';

it('conserva referencias por caso en la sesión y las elimina al desmontarla', () => {
  const first = renderHook(() => useInvestigationMemory(), { wrapper: InvestigationMemoryProvider });
  act(() => first.result.current.remember('case-1', 'job-1'));
  act(() => first.result.current.remember('case-2', 'job-2'));
  expect(first.result.current.jobs).toEqual({ 'case-1': 'job-1', 'case-2': 'job-2' });
  act(() => first.result.current.remember('case-1', 'job-1'));
  first.unmount();
  const second = renderHook(() => useInvestigationMemory(), { wrapper: InvestigationMemoryProvider });
  expect(second.result.current.jobs).toEqual({});
});
