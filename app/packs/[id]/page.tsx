import { Suspense } from "react";
import View from "./View";

// Params are request data, so they're read inside Suspense to keep the shell prerendered.
export default function Page({ params }: PageProps<"/packs/[id]">) {
  return (
    <Suspense fallback={null}>
      <Load params={params} />
    </Suspense>
  );
}

async function Load({ params }: { params: PageProps<"/packs/[id]">["params"] }) {
  const { id } = await params;
  return <View id={id} />;
}
