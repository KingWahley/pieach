import EditBlogClient from './EditBlogClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function EditBlogPostPage() {
  return <EditBlogClient />;
}
