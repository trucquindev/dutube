import { LIMIT_DEFAULT } from "@/constants/constants";
import StudioView from "@/modules/studio/ui/view/studio-view";
import { HydrateClient, trpc } from "@/trpc/server";
import React from "react";

export const dynamic = 'force-dynamic';

const page = async () => {
  void trpc.studios.getMany.prefetchInfinite({
    limit: LIMIT_DEFAULT,
  });
  return (
    <HydrateClient>
      <StudioView />
    </HydrateClient>
  );
};

export default page;
