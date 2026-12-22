import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Download, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { DEFAULT_BRAND, type Brand } from '@/config/brand';
import { parseData, useSiteData } from '@/data/store';
import { isValidUzPhone, formatUzPhone } from '@/lib/validation';
import { cn } from '@/lib/utils';
import { ConfirmDialog, Field, PageTitle, useRun, useToast } from './adminUi';

export default function AdminSettings() {
  const { data, setBrand, replaceAll, resetToDemo, removeDemoStudents } = useSiteData();
  const toast = useToast();
  const run = useRun();
  const [f, setF] = useState<Brand>(data.brand);
  const [errors, setErrors] = useState<Partial<Record<keyof Brand, string>>>({});
  const [confirm, setConfirm] = useState<'reset' | 'demo' | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const demoCount = data.students.filter((s) => s.isDemo).length;

  useEffect(() => setF(data.brand), [data.brand]);

  const set = (k: keyof Brand, v: string | number) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  async function save(e: FormEvent) {
    e.preventDefault();
    const er: typeof errors = {};
    if (!f.name.trim()) er.name = 'Enter a name';
    if (!isValidUzPhone(f.phone)) er.phone = 'Format: +998 90 123 45 67';
    if (!/^https:\/\/t\.me\/[\w\d_]+/i.test(f.telegram)) er.telegram = 'e.g. https://t.me/dreamzone';
    if (f.mapsUrl && !/^https:\/\//i.test(f.mapsUrl)) er.mapsUrl = 'Paste a full link starting with https://';
    if (!Number.isInteger(f.foundedYear) || f.foundedYear < 1990 || f.foundedYear > new Date().getFullYear()) er.foundedYear = 'Invalid year';
    setErrors(er);
    if (Object.keys(er).length) return toast('error', 'The form has errors');
    await run(() => setBrand({ ...f, name: f.name.trim() }), 'Settings saved');
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dreamzone-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('ok', 'Backup downloaded');
  }

  async function importJson(fl?: File) {
    if (!fl) return;
    try {
      await replaceAll(parseData(await fl.text()));
      toast('ok', 'Data restored from file');
    } catch (e) {
      toast('error', e instanceof Error ? e.message : 'Could not read the file');
    } finally {
      if (file.current) file.current.value = '';
    }
  }

  const input = (k: keyof Brand, label: string, hint?: string, type = 'text') => (
    <Field label={label} htmlFor={`b-${k}`} error={errors[k]} hint={hint}>
      <input id={`b-${k}`} type={type} className={cn('input', errors[k] && 'input-error')} value={f[k]}
        onChange={(e) => set(k, type === 'number' ? e.target.valueAsNumber : k === 'phone' ? formatUzPhone(e.target.value) : e.target.value)} />
    </Field>
  );

  return (
    <>
      <PageTitle title="Settings" subtitle="Centre details and data backup." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <form onSubmit={save} noValidate className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <h2 className="text-lg font-bold sm:col-span-2">Centre details</h2>
          {input('name', 'Centre name')}
          {input('tagline', 'Tagline (on share images)')}
          {input('phone', 'Phone', 'Shown on the website and the “Call us” button', 'tel')}
          {input('telegram', 'Telegram link', 'https://t.me/…', 'url')}
          {input('instagram', 'Instagram', '@username or instagram.com link')}
          <div className="sm:col-span-2">{input('address', 'Address')}</div>
          {input('mapsUrl', 'Map link', 'Yandex Maps or Google Maps link to the centre', 'url')}
          {input('workingHours', 'Opening hours')}
          {input('city', 'City')}
          {input('foundedYear', 'Year founded', undefined, 'number')}
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary"><Save className="h-4 w-4" />Save</button>
            <button type="button" className="btn-ghost" onClick={() => setF(DEFAULT_BRAND)}>Default values</button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="card p-5 sm:p-6">
            <h2 className="text-lg font-bold">Backup</h2>
            <p className="muted mt-1 text-sm">Save all data to a JSON file, or restore it from one. Useful as a backup or for moving data.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-secondary" onClick={exportJson}><Download className="h-4 w-4" />Download</button>
              <button className="btn-secondary" onClick={() => file.current?.click()}><Upload className="h-4 w-4" />Restore from file</button>
              <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="JSON file" onChange={(e) => importJson(e.target.files?.[0])} />
            </div>
          </div>
          <div className="card border-rose-200 p-5 dark:border-rose-500/20 sm:p-6">
            <h2 className="text-lg font-bold">Demo data</h2>
            <p className="muted mt-1 text-sm">There are {demoCount} sample results right now. Once you add real results, delete the samples — the “DEMO” labels will then disappear from the website.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-secondary text-rose-600" disabled={!demoCount} onClick={() => setConfirm('demo')}><Trash2 className="h-4 w-4" />Delete demo results</button>
              <button className="btn-ghost" onClick={() => setConfirm('reset')}><RotateCcw className="h-4 w-4" />Reset to starting state</button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog open={confirm === 'demo'} onClose={() => setConfirm(null)} title="Delete demo results" confirmLabel="Delete"
        text={`${demoCount} sample results and unused sample teachers will be deleted. Real records you added will be kept.`}
        onConfirm={() => run(removeDemoStudents, 'Demo results deleted')} />
      <ConfirmDialog open={confirm === 'reset'} onClose={() => setConfirm(null)} title="Reset to starting state" confirmLabel="Reset"
        text="All results, teachers and settings you added will be deleted and the demo data restored. We recommend downloading a backup first."
        onConfirm={() => run(resetToDemo, 'Starting state restored')} />
    </>
  );
}
