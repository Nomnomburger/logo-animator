'use client';

import { AppProvider } from '@/lib/context';
import AnimatorApp from '@/components/AnimatorApp';

export default function Home() {
  return (
    <AppProvider>
      <AnimatorApp />
    </AppProvider>
  );
}
