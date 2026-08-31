import React, { useState } from 'react';
import { toast } from 'sonner';
import { Download, FileText, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePolicy } from '../context/PolicyContext';
import { Card } from '../components/ui/Card';
import { Btn } from '../components/ui/Button';
import { statusBadge } from '../components/ui/Badge';
import { POLICIES as MOCK_POLICIES } from '../services/mockData';

export const PolicyComparisonPage = () => {
  const { navigate } = useAuth();
  const { policies } = usePolicy();

  const displayPolicies = policies.length > 0 ? policies : MOCK_POLICIES;

  const [selected, setSelected] = useState([displayPolicies[0]?.id || "", displayPolicies[1]?.id || "", ""]);

  const activeSelections = selected.filter(Boolean);
  const hasDuplicates = new Set(activeSelections).size !== activeSelections.length;

  const compared = selected
    .map(id => displayPolicies.find(p => p.id === id || p._id === id))
    .filter((p): p is typeof displayPolicies[0] => !!p);

  const handleExport = () => {
    if (compared.length < 2) {
      toast.error("Please select at least 2 policies to export comparison.");
      return;
    }
    if (hasDuplicates) {
      toast.error("Please resolve duplicate policy selections before exporting.");
      return;
    }

    const headers = ["Attribute", ...compared.map(p => p.title)];
    const rows = [
      ["Ministry", ...compared.map(p => p.ministry)],
      ["Category", ...compared.map(p => p.category)],
      ["State / Scope", ...compared.map(p => p.state || 'National')],
      ["Status", ...compared.map(p => p.status)],
      ["Published Date", ...compared.map(p => p.createdAt ? new Date(p.createdAt).toLocaleDateString() : (p.date || 'N/A'))],
      ["Key Benefit", ...compared.map(p => p.benefits)],
      ["Eligibility Criteria", ...compared.map(p => Array.isArray(p.eligibility) ? p.eligibility.join("; ") : p.eligibility)],
      ["Application Process", ...compared.map(p => p.applicationProcess)],
      ["Description", ...compared.map(p => p.description)],
    ];

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    const escapeCSV = (str: string) => {
      if (!str) return '""';
      const formatted = str.replace(/"/g, '""');
      return `"${formatted}"`;
    };

    csvContent += headers.map(escapeCSV).join(",") + "\n";
    rows.forEach(row => {
      csvContent += row.map(escapeCSV).join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `policy_comparison_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Comparison exported successfully.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 text-left">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3530]">Policy Comparison</h2>
          <p className="text-sm text-[#6B8C82]">Compare up to 3 policies side by side</p>
        </div>
        <Btn variant="primary" size="md" icon={Download} disabled={compared.length < 2 || hasDuplicates} onClick={handleExport}>
          Export Comparison
        </Btn>
      </div>

      {hasDuplicates && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm font-medium flex items-center gap-2">
          <AlertCircle size={16} className="text-red-600 flex-shrink-0" />
          <span>You have selected the same policy. Choose another policy to compare.</span>
        </div>
      )}

      {/* Policy Selector */}
      <Card className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[0, 1, 2].map(i => (
            <div key={i}>
              <label className="block text-xs font-medium text-[#6B8C82] mb-1.5">
                Policy {i + 1}{i === 2 && " (optional)"}
              </label>
              <select
                value={selected[i] || ""}
                onChange={e => {
                  const n = [...selected];
                  n[i] = e.target.value;
                  setSelected(n);
                }}
                className="w-full rounded-xl border border-[rgba(47,111,94,0.15)] bg-[#F4F7F5] pl-3 pr-10 py-2.5 text-sm text-[#1C3530] focus:outline-none focus:ring-2 focus:ring-[#2F6F5E]/20 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%236B8C82%22%20stroke-width%3D%222%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20d%3D%22M19%209l-7%207-7-7%22%20%2F%3E%3C%2Fsvg%3E')] bg-[length:1.25rem_1.25rem] bg-[position:right_0.75rem_center] bg-no-repeat"
              >
                <option value="">Select a policy…</option>
                {displayPolicies.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </Card>

      {/* Comparison Table */}
      {compared.length >= 2 && (
        <Card className={`overflow-hidden transition-opacity duration-200 ${hasDuplicates ? "opacity-40 pointer-events-none" : ""}`}>
          {/* Policy Headers */}
          <div className="grid border-b border-[rgba(47,111,94,0.08)]" style={{ gridTemplateColumns: `200px repeat(${compared.length}, 1fr)` }}>
            <div className="p-4 bg-[#FAFAF7] flex items-center gap-2">
              <FileText size={16} className="text-[#2F6F5E]" />
              <span className="font-semibold text-[#1C3530] text-xs">Policy Details</span>
            </div>
            {compared.map((p, idx) => (
              <div key={`${p.id}-${idx}`} className="p-4 border-l border-[rgba(47,111,94,0.08)]">
                <div className="w-10 h-10 rounded-xl bg-[#E7F3EF] flex items-center justify-center mb-2">
                  <FileText size={18} className="text-[#2F6F5E]" />
                </div>
                <h3 className="font-semibold text-[#1C3530] text-sm line-clamp-2">{p.title}</h3>
                <p className="text-xs text-[#6B8C82] mt-1">{p.ministry}</p>
                <div className="mt-2">{statusBadge(p.status)}</div>
              </div>
            ))}
          </div>

          {/* Comparison Rows */}
          {[
            { label: "Ministry", key: "ministry" as const },
            { label: "Category", key: "category" as const },
            { label: "State / Scope", key: "state" as const },
            { label: "Published Date", key: "date" as const },
            { label: "Key Benefit", key: "benefits" as const },
            { label: "Application Process", key: "applicationProcess" as const },
          ].map((row, ri) => (
            <div
              key={row.label}
              className={`grid border-b border-[rgba(47,111,94,0.06)] ${ri % 2 === 0 ? "bg-white" : "bg-[#FAFAF7]"}`}
              style={{ gridTemplateColumns: `200px repeat(${compared.length}, 1fr)` }}
            >
              <div className="p-4 text-xs font-semibold text-[#6B8C82] flex items-start">{row.label}</div>
              {compared.map((p, idx) => (
                <div key={`${p.id}-${idx}`} className="p-4 border-l border-[rgba(47,111,94,0.06)] text-sm text-[#1C3530]">
                  {row.key === "benefits" ? (
                    <span className="font-medium text-[#2F6F5E]">{p[row.key]}</span>
                  ) : row.key === "applicationProcess" ? (
                    <span className="text-xs text-[#6B8C82]">{p[row.key]}</span>
                  ) : (
                    <span>{p[row.key]}</span>
                  )}
                </div>
              ))}
            </div>
          ))}

          {/* Eligibility comparison */}
          <div className="grid" style={{ gridTemplateColumns: `200px repeat(${compared.length}, 1fr)` }}>
            <div className="p-4 text-xs font-semibold text-[#6B8C82] flex items-start">Eligibility Criteria</div>
            {compared.map((p, idx) => (
              <div key={`${p.id}-${idx}`} className="p-4 border-l border-[rgba(47,111,94,0.06)]">
                <ul className="space-y-1.5">
                  {p.eligibility.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#6B8C82]">
                      <Check size={12} className="text-[#2F6F5E] flex-shrink-0 mt-0.5" />
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
