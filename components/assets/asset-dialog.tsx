"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assetsApi } from "@/lib/api";
import { friendlyError } from "@/lib/display";
import {
  assetStatuses,
  categories,
  formatEnumLabel,
  type Asset,
  type AssetPayload,
  type AssetStatus,
  type Category,
} from "@/lib/types";

export type AssetDialogState = {
  open: boolean;
  mode: "create" | "edit" | "view";
  asset: Asset | null;
};

type AssetFormErrors = Partial<Record<keyof AssetPayload, string>>;

const defaultAssetForm: AssetPayload = {
  name: "",
  category: "HARDWARE",
  serialNumber: "",
  status: "AVAILABLE",
  purchaseDate: new Date().toISOString().slice(0, 10),
  assignedToId: null,
};

function validateAssetForm(values: AssetPayload) {
  const errors: AssetFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Asset name is required.";
  }

  if (!values.serialNumber.trim()) {
    errors.serialNumber = "Serial number is required.";
  }

  if (!values.purchaseDate) {
    errors.purchaseDate = "Purchase date is required.";
  }

  return errors;
}

function buildAssetForm(asset: Asset | null): AssetPayload {
  if (!asset) {
    return defaultAssetForm;
  }

  return {
    name: asset.name,
    category: asset.category,
    serialNumber: asset.serialNumber,
    status: asset.status,
    purchaseDate: asset.purchaseDate?.slice(0, 10) ?? "",
    assignedToId: asset.assignedToId ?? asset.assignedTo?.id ?? null,
  };
}

type AssetDialogProps = {
  state: AssetDialogState;
  canEdit: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (asset: Asset) => void;
};

export function AssetDialog({
  state,
  canEdit,
  onOpenChange,
  onSaved,
}: AssetDialogProps) {
  const [values, setValues] = useState<AssetPayload>(() =>
    buildAssetForm(state.asset),
  );
  const [errors, setErrors] = useState<AssetFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isReadOnly = state.mode === "view" || !canEdit;
  const isCreate = state.mode === "create";
  const title = isCreate
    ? "Create asset"
    : isReadOnly
      ? "Asset details"
      : "Edit asset";

  function updateValue<Key extends keyof AssetPayload>(
    key: Key,
    value: AssetPayload[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadOnly) {
      onOpenChange(false);
      return;
    }

    const nextErrors = validateAssetForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const payload: AssetPayload = {
      ...values,
      name: values.name.trim(),
      serialNumber: values.serialNumber.trim(),
      assignedToId: values.assignedToId?.trim() || null,
    };

    try {
      const asset =
        state.mode === "edit" && state.asset
          ? await assetsApi.update(state.asset.id, payload)
          : await assetsApi.create(payload);
      onSaved(asset);
      toast.success(isCreate ? "Asset created." : "Asset updated.");
      onOpenChange(false);
    } catch (error) {
      toast.error(friendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isReadOnly
              ? "Review asset details."
              : "Keep asset data accurate for inventory and assignment tracking."}
          </DialogDescription>
        </DialogHeader>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="asset-name">Name</Label>
              <Input
                id="asset-name"
                value={values.name}
                disabled={isReadOnly}
                onChange={(event) => updateValue("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? (
                <p className="text-sm text-destructive">{errors.name}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="asset-serial">Serial number</Label>
              <Input
                id="asset-serial"
                value={values.serialNumber}
                disabled={isReadOnly}
                onChange={(event) =>
                  updateValue("serialNumber", event.target.value)
                }
                aria-invalid={Boolean(errors.serialNumber)}
              />
              {errors.serialNumber ? (
                <p className="text-sm text-destructive">
                  {errors.serialNumber}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={values.category}
                disabled={isReadOnly}
                onValueChange={(value) =>
                  updateValue("category", value as Category)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {formatEnumLabel(category)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={values.status}
                disabled={isReadOnly}
                onValueChange={(value) =>
                  updateValue("status", value as AssetStatus)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {assetStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {formatEnumLabel(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="asset-purchase-date">Purchase date</Label>
              <Input
                id="asset-purchase-date"
                type="date"
                value={values.purchaseDate}
                disabled={isReadOnly}
                onChange={(event) =>
                  updateValue("purchaseDate", event.target.value)
                }
                aria-invalid={Boolean(errors.purchaseDate)}
              />
              {errors.purchaseDate ? (
                <p className="text-sm text-destructive">
                  {errors.purchaseDate}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="asset-assigned">Assigned user ID</Label>
              <Input
                id="asset-assigned"
                value={values.assignedToId ?? ""}
                disabled={isReadOnly}
                onChange={(event) =>
                  updateValue("assignedToId", event.target.value || null)
                }
                placeholder="Optional"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : null}
              {isReadOnly
                ? "Close"
                : isCreate
                  ? "Create asset"
                  : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
