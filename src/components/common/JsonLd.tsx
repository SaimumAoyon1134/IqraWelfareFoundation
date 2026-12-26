import { Helmet } from "react-helmet-async";

/** Schema.org structured data (JSON-LD). */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Helmet>
  );
}
