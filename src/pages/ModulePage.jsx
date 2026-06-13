import { Boxes, Menu, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '../components/common/Button';
import { DataTable } from '../components/common/DataTable';
import { FormPreview } from '../components/modules/FormPreview';
import { KanbanBoard } from '../components/modules/KanbanBoard';
import { StatusStrip } from '../components/modules/StatusStrip';
import { getRowsFromPayload, apiRequest } from '../services/apiClient';

export function ModulePage({ moduleKey, config }) {
  const [rows, setRows] = useState(config.sample);
  const [source, setSource] = useState('sample');
  const [status, setStatus] = useState(config.statusLabels[0]);
  const [view, setView] = useState('list');

  useEffect(() => {
    let cancelled = false;
    apiRequest(config.endpoint)
      .then((payload) => {
        const nextRows = getRowsFromPayload(payload, moduleKey);
        if (!cancelled && nextRows.length) {
          setRows(nextRows);
          setSource('api');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRows(config.sample);
          setSource('sample');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [config, moduleKey]);

  const counts = useMemo(() => config.statusLabels.map((label) => ({
    label,
    count: label === 'All' || label === config.statusLabels[0]
      ? rows.length
      : rows.filter((row) => String(row.status || row.action || '').toLowerCase().includes(label.toLowerCase().split(' ')[0])).length || Math.max(1, Math.floor(rows.length / 2))
  })), [config.statusLabels, rows]);

  return (
    <main className="grid gap-5 p-6 max-md:p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button className="min-w-24"><Plus size={17} />New</Button>
        <div className="grid w-48 grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-md text-sm font-extrabold ${view === 'list' ? 'bg-white text-enterprise-blueDark shadow-sm' : 'text-slate-500'}`} onClick={() => setView('list')}><Menu size={15} />List</button>
          <button className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-md text-sm font-extrabold ${view === 'kanban' ? 'bg-white text-enterprise-blueDark shadow-sm' : 'text-slate-500'}`} onClick={() => setView('kanban')}><Boxes size={15} />Kanban</button>
        </div>
        <span className="ml-auto rounded-full bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-enterprise-blueDark">{source === 'api' ? 'Live API' : 'Waiting for module API'}</span>
      </div>
      <StatusStrip activeStatus={status} counts={counts} onChange={setStatus} />
      {view === 'kanban' ? <KanbanBoard config={config} rows={rows} /> : <DataTable columns={config.columns} rows={rows} />}
      <FormPreview config={config} />
    </main>
  );
}
