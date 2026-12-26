import { Button } from '@/components/buttons';
import { EmptyState } from '@/components/rows';
import { Screen, TopBar } from '@/components/screen';
import { openTab } from '@/lib/nav';

/** For links to something that was deleted, or a trip the person left. */
export function NotFound() {
  return (
    <Screen top={<TopBar title="Not here any more" />}>
      <EmptyState icon="magnifying-glass" title="We could not find this" text="It was removed, or it belongs to a trip that you are not in.">
        <Button label="Go to home" onPress={() => openTab('home')} />
      </EmptyState>
    </Screen>
  );
}
