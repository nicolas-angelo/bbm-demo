"use client";

import { categoryKey, type InterviewAudience, type InterviewPlacementOptions } from "@repo/shared/tracks";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useActionState, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent,
  ComboboxEmpty, ComboboxItem, ComboboxList, useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { saveInterviewPlacement } from "./actions";

type PlacementEditorProps = {
  slug: string;
  title: string;
  assigned: string[];
  available: string[];
  tracks: InterviewPlacementOptions["tracks"];
  audience: InterviewAudience;
};

function PlacementForm({ slug, assigned, available, tracks, audience, onSave }: Omit<PlacementEditorProps, "title"> & { onSave: () => void }) {
  const id = useId();
  const anchor = useComboboxAnchor();
  const trackAnchor = useComboboxAnchor();
  const [selected, setSelected] = useState(assigned);
  const [query, setQuery] = useState("");
  const [everyone, setEveryone] = useState(audience.everyone);
  const [selectedTracks, setSelectedTracks] = useState(() => audience.trackIds.flatMap(id => tracks.find(track => track.id === id) ?? []));
  const [state, action, pending] = useActionState(async () => {
    const result = await saveInterviewPlacement(slug, {
      categories: selected,
      audience: { everyone, trackIds: everyone ? [] : selectedTracks.map(track => track.id) },
    });
    if (!result.error) onSave();
    return result;
  }, {});
  const selectedKeys = new Set(selected.map(categoryKey));
  const term = categoryKey(query);
  const create = term && !selectedKeys.has(term) && !available.some(category => categoryKey(category) === term)
    ? query.trim().normalize("NFC")
    : "";
  const choices = available.filter(category => {
    const key = categoryKey(category);
    return !selectedKeys.has(key) && key.includes(term);
  });
  const matches = selected.length < 20 ? [...choices, ...(create ? [create] : [])] : [];

  return (
    <form action={action} className="flex min-h-0 flex-1 flex-col">
      <FieldGroup className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <Field>
          <FieldLabel htmlFor={`${id}-categories`}>Categories</FieldLabel>
          <FieldDescription>Topic labels shown on the prompt.</FieldDescription>
          <Combobox
            multiple
            disabled={pending}
            value={selected}
            inputValue={query}
            onInputValueChange={setQuery}
            onValueChange={values => {
              setSelected(values);
              setQuery("");
            }}
            items={matches}
            filter={null}
            autoHighlight
          >
            <ComboboxChips ref={anchor}>
              {selected.map(category => (
                <ComboboxChip
                  key={category}
                  className="h-auto min-h-6 max-w-full whitespace-normal wrap-anywhere"
                  removeLabel={`Remove ${category}`}
                >
                  {category}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={`${id}-categories`}
                placeholder="Find or create a category…"
                className="min-w-40"
                maxLength={80}
                onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }}
              />
            </ComboboxChips>
            <ComboboxContent anchor={anchor}>
              <ComboboxEmpty>{selected.length >= 20 ? "This prompt already has 20 categories." : "No categories to add."}</ComboboxEmpty>
              <ComboboxList>
                {(category: string) => (
                  <ComboboxItem key={category} value={category} className="wrap-anywhere">
                    {category === create ? <><IconPlus aria-hidden="true" /> Create “{category}”</> : category}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Field>
        <FieldSet>
          <FieldLegend id={`${id}-audience`}>Recommended for</FieldLegend>
          <RadioGroup aria-labelledby={`${id}-audience`} disabled={pending}
            value={everyone ? "everyone" : "tracks"} onValueChange={value => setEveryone(value === "everyone")}>
            <Field orientation="horizontal">
              <RadioGroupItem id={`${id}-everyone`} value="everyone" />
              <FieldLabel htmlFor={`${id}-everyone`}>Everyone</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem id={`${id}-specific`} value="tracks" />
              <FieldLabel htmlFor={`${id}-specific`}>Selected tracks</FieldLabel>
            </Field>
          </RadioGroup>
          {!everyone && (
            <Field>
              <FieldLabel htmlFor={`${id}-tracks`}>Tracks</FieldLabel>
              <Combobox multiple disabled={pending} value={selectedTracks} onValueChange={setSelectedTracks}
                items={tracks.filter(track => !selectedTracks.some(selected => selected.id === track.id))}
                itemToStringLabel={track => track.label} isItemEqualToValue={(item, value) => item.id === value.id}>
                <ComboboxChips ref={trackAnchor}>
                  {selectedTracks.map(track => <ComboboxChip key={track.id} removeLabel={`Remove ${track.label}`}>{track.label}</ComboboxChip>)}
                  <ComboboxChipsInput id={`${id}-tracks`} placeholder="Find a track…" className="min-w-32"
                    onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
                </ComboboxChips>
                <ComboboxContent anchor={trackAnchor}>
                  <ComboboxEmpty>No tracks to add.</ComboboxEmpty>
                  <ComboboxList>
                    {(track: InterviewPlacementOptions["tracks"][number]) => <ComboboxItem key={track.id} value={track}>{track.label}</ComboboxItem>}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              <FieldDescription>Matches a learner’s engineering role or interests.</FieldDescription>
            </Field>
          )}
        </FieldSet>
        {state.error && <FieldError role="alert">{state.error}</FieldError>}
      </FieldGroup>
      <SheetFooter className="shrink-0 sm:flex-row sm:justify-end">
        <SheetClose render={<Button variant="outline" disabled={pending} />}>Cancel</SheetClose>
        <Button type="submit" disabled={pending || (!everyone && !selectedTracks.length)}>{pending ? "Saving…" : "Save changes"}</Button>
      </SheetFooter>
    </form>
  );
}

export function InterviewPlacementEditor(props: PlacementEditorProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" size="icon" aria-label={`Edit targeting for ${props.title}`} title="Edit categories and targeting" />}>
        <IconPencil aria-hidden="true" />
      </SheetTrigger>
      <SheetContent className="data-[side=right]:w-full sm:data-[side=right]:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit categories and targeting</SheetTitle>
          <SheetDescription className="wrap-anywhere">{props.title}</SheetDescription>
        </SheetHeader>
        {open && <PlacementForm {...props} onSave={() => { setOpen(false); router.refresh(); }} />}
      </SheetContent>
    </Sheet>
  );
}
