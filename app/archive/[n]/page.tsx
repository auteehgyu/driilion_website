import { Suspense } from "react";
import View from "./View";

// Params are request data, so they're read inside Suspense to keep the shell prerendered.
export default function Page({ params }: PageProps<"/archive/[n]">) {
  return (
    <Suspense fallback={null}>
      <Load params={params} />
    </Suspense>
  );
}

async function Load({ params }: { params: PageProps<"/archive/[n]">["params"] }) {
  const { n } = await params;
  return <View n={n} />;
}
