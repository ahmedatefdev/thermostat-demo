import { useEffect, useRef } from 'react';

export const useRenderCounter = (componentName: string) => {
  const renderCount = useRef(0);

  renderCount.current += 1;

  useEffect(() => {
    console.log(`[${componentName}] Render #${renderCount.current}`);
  });

  return renderCount.current;
};
