import { useEffect } from "react";

// Removing the last item on the last page would leave an empty page, so step back to the last one
// that has items. Replaces the address: Back must not return to the page that is gone.
// Pass undefined while the total still belongs to the previous filters
export function useLastPage(page: number, lastPage: number | undefined) {
  useEffect(() => {
    if (!lastPage || page <= lastPage) return;
    const params = new URLSearchParams(window.location.search);
    if (lastPage > 1) params.set("page", String(lastPage));
    else params.delete("page");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [page, lastPage]);
}
