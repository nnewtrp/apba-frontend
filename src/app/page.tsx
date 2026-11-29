import { Container } from "@/components/foundations/container";
import en from "../../messages/en.json";

export default function Home() {
  return (
    <Container as="main" className="py-12">
      <h1 className="font-semibold text-primary">{en.home.title}</h1>
    </Container>
  );
}
