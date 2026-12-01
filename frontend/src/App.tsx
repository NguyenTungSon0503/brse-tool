import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SAMPLE_GLOSSARY } from "@/data/mock";
import { LauncherApp, type Screen } from "@/features/launcher/launcher-app";
import { SettingsApp, type Section } from "@/features/settings/settings-app";
import type { Entry } from "@/lib/search";

type View = "launcher" | "settings";

/** URL dạng #launcher/rewrite hoặc #settings/cost mở thẳng một màn hình. */
function readHash() {
  const [view, sub] = location.hash.slice(1).split("/");
  return { view: (view === "settings" ? "settings" : "launcher") as View, sub: sub || undefined };
}

export default function App() {
  const [initial] = React.useState(readHash);
  const [view, setView] = React.useState<View>(initial.view);
  const [glossary, setGlossary] = React.useState<Entry[]>(SAMPLE_GLOSSARY);

  return (
    <Tabs value={view} onValueChange={(v) => setView(v as View)} className="flex min-h-svh flex-col items-center gap-6 px-4 py-8">
      <TabsList aria-label="Cửa sổ">
        <TabsTrigger value="launcher">Launcher</TabsTrigger>
        <TabsTrigger value="settings">Cài đặt</TabsTrigger>
      </TabsList>
      {/* forceMount giữ trạng thái của cả hai cửa sổ khi chuyển qua lại. */}
      <TabsContent value="launcher" forceMount className="w-full data-[state=inactive]:hidden">
        <LauncherApp glossary={glossary} onGlossaryChange={setGlossary} onOpenSettings={() => setView("settings")} initial={initial.view === "launcher" ? (initial.sub as Screen) : undefined} />
      </TabsContent>
      <TabsContent value="settings" forceMount className="w-full data-[state=inactive]:hidden">
        <SettingsApp glossary={glossary} onGlossaryChange={setGlossary} initial={initial.view === "settings" ? (initial.sub as Section) : undefined} />
      </TabsContent>
    </Tabs>
  );
}
