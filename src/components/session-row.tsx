import { ListRow } from '@/components/list-row';
import type { Session, SessionSummary } from '@/db/sessions';

export function sessionTitle(session: Session) {
  return session.title ?? session.establishment ?? 'Untitled session';
}

export function sessionDate(session: Session) {
  return new Date(session.playedAt).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  });
}

export function SessionRow({ session }: { session: SessionSummary }) {
  const games = session.gameCount === 1 ? 'game' : 'games';

  return (
    <ListRow
      href={{ pathname: '/session/[id]', params: { id: session.id } }}
      title={sessionTitle(session)}
      subtitle={`${sessionDate(session)} · ${session.gameCount} ${games}`}
    />
  );
}
