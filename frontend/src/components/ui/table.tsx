import * as React from "react";
import { cn } from "@/lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="w-full overflow-x-auto">
      <table data-slot="table" className={cn("w-full border-collapse text-left text-[13px]", className)} {...props} />
    </div>
  );
}
const TableHeader = (props: React.ComponentProps<"thead">) => <thead data-slot="table-header" {...props} />;
const TableBody = (props: React.ComponentProps<"tbody">) => <tbody data-slot="table-body" {...props} />;
const TableRow = ({ className, ...props }: React.ComponentProps<"tr">) => <tr data-slot="table-row" className={cn("border-b", className)} {...props} />;
const TableHead = ({ className, ...props }: React.ComponentProps<"th">) => <th data-slot="table-head" className={cn("py-2 text-[12px] font-medium text-ink-muted", className)} {...props} />;
const TableCell = ({ className, ...props }: React.ComponentProps<"td">) => <td data-slot="table-cell" className={cn("py-2", className)} {...props} />;

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
