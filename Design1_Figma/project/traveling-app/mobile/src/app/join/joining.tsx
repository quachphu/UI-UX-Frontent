import { useEffect, useState } from 'react';

import { Button } from '@/components/buttons';
import { EmptyState, PayingDots } from '@/components/rows';
import { Screen } from '@/components/screen';
import { toast } from '@/components/Toast';
import { joinTrip } from '@/data/join';
import { read } from '@/data/store';
import { openTab } from '@/lib/nav';

/** 2.6 */
export default function Joining() {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    const code = read().pendingInvite;
    if (!code) return openTab('home');
    void joinTrip(code).then((ok) => {
      if (!live) return;
      if (!ok) return setFailed(true);
      openTab('home');
      toast('You are in. Say hello in the chat');
    });
    return () => void (live = false);
  }, [attempt]);
  return (
    <Screen testID="joining">
      {failed ? (
        <EmptyState icon="warning-circle" title="We could not open the trip" text="Check your internet and try again. Your invite still works.">
          <Button
            label="Try again"
            onPress={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          />
          <Button type="tertiary" label="Go to home" onPress={() => openTab('home')} />
        </EmptyState>
      ) : (
        <EmptyState icon="users" title="Joining the trip" text="Getting the plan, the chat and the budget.">
          <PayingDots />
        </EmptyState>
      )}
    </Screen>
  );
}
