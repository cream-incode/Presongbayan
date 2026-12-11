import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { addToShoppingList } from "@/lib/shopping";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";

export default function AddToListButton({ product, record, quantity = 1, className }: { product: Parameters<typeof addToShoppingList>[0]["product"]; record: Parameters<typeof addToShoppingList>[0]["record"]; quantity?: number; className?: string }) {
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const [state, setState] = useState("idle");
  const queryClient = useQueryClient();

  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setState("adding");
    try {
      await addToShoppingList({ userId: user.id, product, record, quantity });
      queryClient.invalidateQueries({ queryKey: ["shopping"] });
      setState("added");
      toast.success("Added to your shopping list");
      setTimeout(() => setState("idle"), 2200);
    } catch {
      setState("idle");
      toast.error("Could not add this item. Please try again.");
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={state === "added" ? "secondary" : "default"}
      onClick={handleAdd}
      disabled={state === "adding"}
      className={`rounded-full ${className ?? ""}`}
    >
      {state === "added" ? (
        <>
          <Check className="mr-1.5 h-3.5 w-3.5" /> Added
        </>
      ) : (
        <>
          <Plus className="mr-1.5 h-3.5 w-3.5" /> {state === "adding" ? "Adding…" : "Add to list"}
        </>
      )}
    </Button>
  );
}
