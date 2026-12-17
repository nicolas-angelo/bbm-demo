"use client";

import type { ManagedOption, ManagedOptions, OptionGroup } from "@repo/shared/tracks";
import { IconPlus } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useActionState, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent,
  ComboboxEmpty, ComboboxItem, ComboboxList, useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { saveOnboardingOption } from "./actions";

const groups = [
  { id: "languages", title: "Languages", singular: "language" },
  { id: "frameworks", title: "Frameworks", singular: "framework" },
  { id: "goals", title: "Goals", singular: "goal" },
] as const;

function EditOption({ group, option, onSaved }: { group: OptionGroup; option: ManagedOption; onSaved: () => void }) {
  const [label, setLabel] = useState(option.label);
  const [enabled, setEnabled] = useState(option.enabled);
  const [state, action, pending] = useActionState(async () => {
    const result = await saveOnboardingOption(group, option.id, { label, enabled });
    if (!result.error) onSaved();
    return result;
  }, {});
  return (
    <form action={action} className="flex min-h-0 flex-1 flex-col">
      <FieldGroup className="overflow-y-auto px-4 pb-4">
        <Field>
          <FieldLabel htmlFor={`${group}-option-name`}>Name</FieldLabel>
          <Input id={`${group}-option-name`} value={label} onChange={event => setLabel(event.target.value)} maxLength={80} required />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${group}-option-status`}>Status</FieldLabel>
          <NativeSelect
            id={`${group}-option-status`}
            value={enabled ? "enabled" : "disabled"}
            onChange={event => setEnabled(event.target.value === "enabled")}
            aria-describedby={`${group}-status-description`}
            className="w-full"
          >
            <NativeSelectOption value="enabled">Enabled</NativeSelectOption>
            <NativeSelectOption value="disabled">Disabled</NativeSelectOption>
          </NativeSelect>
          <FieldDescription id={`${group}-status-description`}>Disabled options are hidden from onboarding and stop contributing to recommendation scores.</FieldDescription>
        </Field>
        {state.error && <FieldError role="alert">{state.error}</FieldError>}
      </FieldGroup>
      <SheetFooter className="sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" disabled={pending} />}>Cancel</SheetClose>
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
      </SheetFooter>
    </form>
  );
}

function GroupTags({ group, options }: { group: (typeof groups)[number]; options: ManagedOption[] }) {
  const anchor = useComboboxAnchor();
  const editTrigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<ManagedOption | null>(null);
  const [saving, startSaving] = useTransition();
  const label = query.trim();
  const duplicate = options.some(option => option.label.toLowerCase() === label.toLowerCase());
  const createOption = label && !duplicate ? { id: "", label, enabled: true } : null;

  function create(option: ManagedOption) {
    startSaving(async () => {
      setError("");
      const result = await saveOnboardingOption(group.id, null, { label: option.label, enabled: true });
      if (result.error) {
        setQuery(option.label);
        setError(result.error);
        return;
      }
      setQuery("");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Combobox
        multiple
        items={createOption ? [createOption] : []}
        value={options}
        inputValue={query}
        onInputValueChange={value => {
          setQuery(value);
          setError("");
        }}
        onValueChange={value => {
          const created = value.find(option => option.id === "");
          if (created && !saving) create(created);
        }}
        itemToStringLabel={option => option.label}
        isItemEqualToValue={(item, option) => item.id === option.id}
        filter={null}
        autoHighlight
      >
        <ComboboxChips ref={anchor}>
          {options.map(option => (
            <ComboboxChip key={option.id} showRemove={false} className="h-auto max-w-full p-0">
              <Button
                type="button"
                variant={option.enabled ? "secondary" : "ghost"}
                size="xs"
                className="h-auto min-h-7 max-w-full whitespace-normal wrap-anywhere"
                aria-label={`Edit ${option.label}${option.enabled ? "" : ", disabled"}`}
                onMouseDown={event => event.stopPropagation()}
                onClick={event => {
                  editTrigger.current = event.currentTarget;
                  setQuery("");
                  setError("");
                  setEditing(option);
                }}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") event.stopPropagation();
                }}
              >
                {option.label}{!option.enabled && " (disabled)"}
              </Button>
            </ComboboxChip>
          ))}
          <ComboboxChipsInput
            aria-label={`Add ${group.singular}`}
            placeholder={`Add ${group.singular}…`}
            className="min-w-32 py-1"
            maxLength={80}
            aria-invalid={Boolean(error)}
            readOnly={saving}
          />
        </ComboboxChips>
        {label && (
          <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>This name already exists.</ComboboxEmpty>
            <ComboboxList>
              {createOption && (
                <ComboboxItem value={createOption}>
                  <IconPlus aria-hidden="true" />
                  Create “{createOption.label}”
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        )}
      </Combobox>
      {saving && <p role="status" className="text-sm text-muted-foreground">Creating {group.singular}…</p>}
      {error && <FieldError role="alert">{error}</FieldError>}

      <Sheet open={editing !== null} onOpenChange={open => { if (!open) setEditing(null); }}>
        <SheetContent finalFocus={editTrigger} className="data-[side=right]:w-full sm:data-[side=right]:max-w-md">
          <SheetHeader><SheetTitle>Edit {group.singular}</SheetTitle></SheetHeader>
          {editing && (
            <EditOption option={editing} group={group.id} onSaved={() => { setEditing(null); router.refresh(); }} />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function OptionTags({ options }: { options: ManagedOptions }) {
  return (
    <Tabs defaultValue="languages" className="gap-4">
      <TabsList aria-label="Onboarding options" className="grid w-full grid-cols-3 sm:w-fit">
        {groups.map(group => <TabsTrigger key={group.id} value={group.id}>{group.title}</TabsTrigger>)}
      </TabsList>
      {groups.map(group => (
        <TabsContent key={group.id} value={group.id}><GroupTags group={group} options={options[group.id]} /></TabsContent>
      ))}
    </Tabs>
  );
}
