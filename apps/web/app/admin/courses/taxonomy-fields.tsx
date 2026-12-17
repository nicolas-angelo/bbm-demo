"use client";

import type { CourseOptions, CourseTaxonomy } from "@repo/shared/learn";
import { useId, useState } from "react";

import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList, useComboboxAnchor } from "@/components/ui/combobox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

type Choice = { id: string; label: string };

function TaxonomyField({ name, label, items, initial, disabled }: {
  name: keyof CourseTaxonomy;
  label: string;
  items: Choice[];
  initial: string[];
  disabled: boolean;
}) {
  const id = useId();
  const anchor = useComboboxAnchor();
  const [selection, setSelection] = useState(() => {
    const byId = new Map(items.map(item => [item.id, item]));
    return initial.flatMap(id => byId.get(id) ?? []);
  });

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {selection.map(item => <input key={item.id} type="hidden" name={name} value={item.id} />)}
      <Combobox multiple items={items.filter(item => !selection.some(value => value.id === item.id))}
        value={selection} onValueChange={setSelection} itemToStringLabel={item => item.label}
        isItemEqualToValue={(item, value) => item.id === value.id} disabled={disabled}>
        <ComboboxChips ref={anchor}>
          {selection.map(item => <ComboboxChip key={item.id} removeLabel={`Remove ${item.label}`}>{item.label}</ComboboxChip>)}
          <ComboboxChipsInput id={id} placeholder={`Find ${label.toLowerCase()}…`} className="min-w-28"
            onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No matching options.</ComboboxEmpty>
          <ComboboxList>
            {(item: Choice) => <ComboboxItem key={item.id} value={item}>{item.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {name === "trackIds" && <FieldDescription>Leave empty to recommend this course to a general audience.</FieldDescription>}
    </Field>
  );
}

export function CourseTaxonomyFields({ options, initial, disabled }: { options: CourseOptions; initial?: CourseTaxonomy; disabled: boolean }) {
  return (
    <>
      <TaxonomyField name="categories" label="Categories" items={options.categories.map(id => ({ id, label: id }))} initial={initial?.categories ?? []} disabled={disabled} />
      <TaxonomyField name="trackIds" label="Tracks" items={options.tracks} initial={initial?.trackIds ?? []} disabled={disabled} />
    </>
  );
}
