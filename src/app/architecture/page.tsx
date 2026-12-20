import { Metadata } from 'next';
import LabWorkspace from "@/app/components/layout/LabWorkspace";

export const metadata: Metadata = {
  title: "Architecture Diagram | Villa Lab",
  description: "Full infrastructure topology diagram of Martin Villa Arreola's homelab — servers, VMs, containers, and network connections.",
};

export default function Architecture() {
  return <LabWorkspace title="HomeLab architecture diagram" />;
}
