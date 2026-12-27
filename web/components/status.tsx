import Link from "next/link";
export function Status({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="stage status">
      <h1>{title}</h1>
      {children}
      <Link className="btn" href="/shelf">
        Browse the shelves
      </Link>
    </main>
  );
}
export function Missing() {
  return <Status title="Nothing here. The shelves are this way." />;
}
