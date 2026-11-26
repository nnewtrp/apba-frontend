import en from "../../messages/en.json";

export default function Home() {
  return (
    <main className="content-container py-12">
      <h1 className="font-semibold text-primary">{en.home.title}</h1>
    </main>
  );
}
