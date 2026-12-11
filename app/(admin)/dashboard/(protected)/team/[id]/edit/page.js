import EditTeamClient from './EditTeamClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function EditTeamMemberPage() {
  return <EditTeamClient />;
}
