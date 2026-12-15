"use client";

import { stageLabels, stages, type ApplicationSummary } from "@bbm/tracker";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ArrowDown, ArrowDownUp, ArrowUp, BriefcaseBusiness } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { CompanyMedia } from "@/components/tracker/company-media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemTitle } from "@/components/ui/item";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { applicationDetailPath } from "@/lib/navigation";
import { formatTrackerDate } from "@/lib/tracker-date";
import { cn } from "@/lib/utils";

function ApplicationItem({ id, labelId, className, children, outlined }: {
  id: string;
  labelId: string;
  className: string;
  children: ReactNode;
  outlined?: boolean;
}) {
  const router = useRouter();

  return (
    <Item
      variant={outlined ? "outline" : "default"}
      className={cn("relative text-left hover:bg-muted", className)}
    >
      {children}
      <button
        type="button"
        aria-labelledby={labelId}
        onClick={() => router.push(applicationDetailPath(id), { scroll: false })}
        className="absolute inset-0 cursor-pointer rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
    </Item>
  );
}

const columns: ColumnDef<ApplicationSummary>[] = [
  {
    accessorKey: "company", header: "Company and role",
    cell: ({ row: { original } }) => (
      <ApplicationItem
        id={original.id}
        labelId={`application-table-title-${original.id}`}
        className="max-w-72 flex-nowrap border-0 px-2 py-1.5 whitespace-normal"
      >
        <CompanyMedia website={original.companyWebsite} />
        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle id={`application-table-title-${original.id}`} className="line-clamp-none break-words">{original.role}</ItemTitle>
          <ItemDescription className="break-words">{original.company}</ItemDescription>
        </ItemContent>
      </ApplicationItem>
    ),
  },
  { accessorKey: "stage", header: "Stage", cell: ({ row }) => <Badge variant="secondary">{stageLabels[row.original.stage]}</Badge> },
  { accessorKey: "appliedOn", header: "Date applied", cell: ({ row }) => formatTrackerDate(row.original.appliedOn) },
  { accessorKey: "nextAction", header: "Next action", cell: ({ row }) => <span className="block max-w-xs break-words whitespace-normal">{row.original.nextAction ?? "—"}</span> },
  { accessorKey: "followUpOn", header: "Follow-up", cell: ({ row }) => formatTrackerDate(row.original.followUpOn) },
];

export function ApplicationTable({ applications }: { applications: ApplicationSummary[] }) {
  "use no memo";

  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("");
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications.filter((item) => (!stage || item.stage === stage) && `${item.company} ${item.role}`.toLowerCase().includes(term));
  }, [applications, search, stage]);
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 manages its own table state and this component opts out of compiler memoization.
  const table = useReactTable({ data: filtered, columns, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });
  const rows = table.getRowModel().rows;

  if (!applications.length) {
    return (
      <Empty className="border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon"><BriefcaseBusiness aria-hidden="true" /></EmptyMedia>
          <EmptyTitle>No applications yet</EmptyTitle>
          <EmptyDescription>Add an application or track a role from Job Postings to start your list.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input aria-label="Search applications" placeholder="Search company or role" value={search} onChange={(event) => setSearch(event.target.value)} className="md:max-w-sm" />
        <NativeSelect aria-label="Filter by stage" value={stage} onChange={(event) => setStage(event.target.value)} className="max-md:w-full">
          <NativeSelectOption value="">All stages</NativeSelectOption>
          {stages.map((item) => <NativeSelectOption key={item} value={item}>{stageLabels[item]}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      {rows.length === 0 ? (
        <Empty className="border bg-card"><EmptyHeader><EmptyTitle>No matching applications</EmptyTitle><EmptyDescription>Try another company, role, or stage.</EmptyDescription></EmptyHeader></Empty>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card md:block">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowDownUp;
                      return (
                        <TableHead key={header.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"}>
                          <Button type="button" variant="ghost" onClick={header.column.getToggleSortingHandler()}>
                            {flexRender(header.column.columnDef.header, header.getContext())}<Icon data-icon="inline-end" aria-hidden="true" />
                          </Button>
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => <TableRow key={row.original.id}>{row.getVisibleCells().map((cell) => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>)}
              </TableBody>
            </Table>
          </div>
          <ul className="flex flex-col gap-3 md:hidden" aria-label="Applications">
            {rows.map(({ original: item }) => (
              <li key={item.id}>
                <ApplicationItem
                  outlined
                  id={item.id}
                  labelId={`application-title-${item.id}`}
                  className="bg-card"
                >
                  <CompanyMedia website={item.companyWebsite} />
                  <ItemContent className="min-w-0">
                    <ItemTitle id={`application-title-${item.id}`} className="line-clamp-none break-words">{item.role}</ItemTitle>
                    <ItemDescription className="break-words">{item.company}</ItemDescription>
                  </ItemContent>
                  <ItemActions><Badge variant="secondary">{stageLabels[item.stage]}</Badge></ItemActions>
                  <ItemFooter className="flex-col items-start gap-1">
                    {item.nextAction && <p className="w-full break-words">{item.nextAction}</p>}
                    <p className="text-xs text-muted-foreground">{item.followUpOn ? `Follow up ${formatTrackerDate(item.followUpOn)}` : item.appliedOn ? `Applied ${formatTrackerDate(item.appliedOn)}` : "No follow-up scheduled"}</p>
                  </ItemFooter>
                </ApplicationItem>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
