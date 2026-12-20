import LabDiagram from "../diagram/LabDiagram";
import infrastructure from "@/data/infrastructure.json";

export default function LabWorkspace({ title }: { title: string }) {
  return (
    <main id="content" tabIndex={-1} className="min-h-0 flex-1 overflow-hidden">
      <h1 className="sr-only">{title}</h1>
      <noscript>
        <style>{".lab-workspace { display: none }"}</style>
        <section className="mx-auto h-full max-w-3xl overflow-auto p-4">
          <h2 className="text-xl font-semibold">Lab inventory</h2>
          <p className="my-3 text-slate-300">Enable JavaScript to explore the diagram and edit layouts.</p>
          <ul className="divide-y divide-slate-800">
            {infrastructure.map(item => (
              <li className="py-3" key={item.id}>
                <strong>{item.name}</strong> · {item.type}
                <p className="text-slate-300">{item.purpose}</p>
              </li>
            ))}
          </ul>
        </section>
      </noscript>
      <LabDiagram />
    </main>
  );
}
