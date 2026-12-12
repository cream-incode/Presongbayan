import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ShoppingBasket, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { myShoppingQuery } from "@/hooks/useCatalog";
import { useBudget } from "@/hooks/useBudget";
import { basketTotal } from "@/lib/shopping";
import PageHeader from "@/components/app/PageHeader";
import AddItemPanel from "@/components/shopping/AddItemPanel";
import ShoppingRow from "@/components/shopping/ShoppingRow";
import BasketSummary from "@/components/shopping/BasketSummary";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/shopping-list")({
  head: () => ({
    meta: [
      { title: "Shopping List — PresyongBayan" },
      { name: "description", content: "Build a shopping list from market prices you trust and keep it inside budget." },
    ],
  }),
  component: ShoppingListPage,
});

function ShoppingListPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const [budget, setBudget] = useBudget();

  const { data: items, isLoading, isError: itemsError, refetch: refetchItems } = useQuery({ ...myShoppingQuery(userId), enabled: !!userId });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["shopping"] });

  const updateQuantity = useMutation<void, Error, { id: string; quantity: number }>({
    mutationFn: ({ id, quantity }) => base44.entities.ShoppingItem.update(id, { quantity }),
    onSuccess: invalidate,
    onError: () => toast.error("Could not update your shopping list. Please try again."),
  });

  const removeItem = useMutation<void, Error, string>({
    mutationFn: async (id) => { await base44.entities.ShoppingItem.delete(id); },
    onSuccess: invalidate,
    onError: () => toast.error("Could not update your shopping list. Please try again."),
  });

  const clearList = useMutation<number, Error, Array<{ id: string }>>({
    mutationFn: async (rows) => { const results = await Promise.allSettled(rows.map((row) => base44.entities.ShoppingItem.delete(row.id))); return results.filter((result) => result.status === "rejected").length; },
    onSuccess: async (failedCount) => { await invalidate(); if (failedCount === 0) toast.success("Shopping list cleared"); else toast.error(`${failedCount} item(s) could not be removed. The list has been refreshed.`); },
  });

  const list = items ?? [];
  const total = basketTotal(list);

  return (
    <>
      <PageHeader
        eyebrow="Shopping list"
        title="Your basket, priced from records you can check."
        description="Every line keeps the vendor, market and price reliability of the record it came from. Change a quantity and the totals update immediately."
        actions={
          list.length > 0 && (
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => clearList.mutate(list)}
              disabled={clearList.isPending}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear list
            </Button>
          )
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_21rem]">
          <div className="space-y-4">
            <AddItemPanel userId={userId} onAdded={invalidate} />

            <div className="rounded-2xl border border-border bg-white">
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <p className="text-sm font-bold text-foreground">
                  {list.length} {list.length === 1 ? "item" : "items"} in your list
                </p>
                <Link to="/compare" className="text-xs font-semibold text-emerald-800 hover:text-primary">
                  Browse prices
                </Link>
              </div>

              {isLoading ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((key) => (
                    <div key={key} className="h-16 animate-pulse rounded-xl bg-secondary/70" />
                  ))}
                </div>
              ) : itemsError ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">Could not load your shopping list.</p>
                  <p className="mt-1 text-sm text-muted-foreground">Please check your connection and try again.</p>
                  <Button variant="outline" className="mt-4 rounded-full" onClick={() => void refetchItems()}>Try again</Button>
                </div>
              ) : list.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                    <ShoppingBasket className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <h2 className="mt-5 text-lg font-bold">Your shopping list is empty</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Add items above, or open the comparison table and add a vendor price straight from there.
                  </p>
                  <Button asChild className="mt-6 rounded-full">
                    <Link to="/compare">Compare prices</Link>
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-border px-5">
                  {list.map((item) => (
                    <ShoppingRow
                      key={item.id}
                      item={item}
                      busy={updateQuantity.isPending || removeItem.isPending}
                      onChangeQuantity={(quantity) => updateQuantity.mutate({ id: item.id, quantity })}
                      onRemove={() => removeItem.mutate(item.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside>
            <BasketSummary items={list} total={total} budget={budget} onBudgetChange={setBudget} />
          </aside>
        </div>
      </div>
    </>
  );
}