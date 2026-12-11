import EditProjectClient from './EditProjectClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function EditProjectPage() {
  return <EditProjectClient />;
}
