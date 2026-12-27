import WrappedPage from "../page";

export default function WrappedAllTimePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <WrappedPage
      params={params}
      searchParams={Promise.resolve({ range: "all" })}
    />
  );
}
