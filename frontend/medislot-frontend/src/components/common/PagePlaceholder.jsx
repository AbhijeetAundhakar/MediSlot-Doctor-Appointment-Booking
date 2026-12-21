import PageHeader from './PageHeader';

export default function PagePlaceholder({ title }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="alert alert-secondary">This dashboard will be built in the next step.</div>
    </>
  );
}
