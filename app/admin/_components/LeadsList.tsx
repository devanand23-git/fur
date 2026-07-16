import type { Lead } from "@prisma/client";

interface LeadsListProps {
  leads: Lead[];
}

export default function LeadsList({ leads }: LeadsListProps) {
  if (leads.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-sand bg-cream-soft p-8 text-center text-sm text-walnut-soft">
        No leads yet. When a customer shares their details with the chat
        assistant, they’ll show up here.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-cream-soft">
      <table className="w-full text-left text-sm">
        <thead className="bg-sand/40 text-xs uppercase tracking-wide text-walnut-soft">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Interested in</th>
            <th className="px-4 py-3">Captured</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-t border-sand">
              <td className="px-4 py-3 font-medium">{lead.name}</td>
              <td className="px-4 py-3">{lead.phone}</td>
              <td className="px-4 py-3 text-walnut-soft">
                {lead.interest ?? "—"}
              </td>
              <td className="px-4 py-3 text-walnut-soft">
                {new Date(lead.createdAt).toLocaleString("en-IN")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
