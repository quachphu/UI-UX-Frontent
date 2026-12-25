import { useEffect } from 'react';

import { Button } from '@/components/buttons';
import { EmptyState } from '@/components/rows';
import { Screen } from '@/components/screen';
import { report } from '@/lib/report';

/** Shown when a screen breaks: 4.7. */
export function ErrorScreen({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => report(error), [error]);
  return (
    <Screen>
      <EmptyState icon="warning-circle" title="Something went wrong" text="The problem is on our side and your plans are safe. Try again in a minute.">
        <Button label="Try again" icon="arrow-counter-clockwise" onPress={() => void retry()} />
      </EmptyState>
    </Screen>
  );
}
