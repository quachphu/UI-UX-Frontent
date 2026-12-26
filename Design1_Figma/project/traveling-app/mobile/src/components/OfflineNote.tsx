import { useSavedAt } from '@/data/network';
import { localTime } from '@/domain/dates';
import { Banner } from './rows';

export function OfflineNote() {
  const at = useSavedAt();
  return <Banner kind="warning" icon="wifi-slash" title="You are offline" detail={`Showing your plan from ${localTime(new Date(at))}`} />;
}
