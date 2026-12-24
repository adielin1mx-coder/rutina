import { useState } from 'react';
import { AlertTriangle, ExternalLink, Link2Off, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { pull, setSyncConfig, useStore, type SyncStatus } from '@/lib/store';

const STATUS: Record<SyncStatus, string> = { off: 'sin conectar', idle: 'al día', syncing: 'sincronizando', pending: 'con cambios por subir', error: 'con error' };

/** Ajustes › Google Sheet: conexión y estado de la sincronización. */
export function SheetSection() {
  const sync = useStore((s) => s.sync);
  const status = useStore((s) => s.status);
  const error = useStore((s) => s.error);
  const lastSync = useStore((s) => s.lastSync);
  const outdated = useStore((s) => s.serverOutdated);
  const [url, setUrl] = useState(sync?.url ?? '');
  const [token, setToken] = useState(sync?.token ?? '');

  function connect() {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url.trim())) {
      toast.error('La URL debe ser la del Web App de Apps Script y terminar en /exec.');
      return;
    }
    if (token.trim().length < 8) {
      toast.error('Usa un token de al menos 8 caracteres.');
      return;
    }
    setSyncConfig({ url: url.trim(), token: token.trim() });
    toast.success('Conectado a tu Google Sheet');
  }

  return (
    <section className="grain space-y-4 rounded-2xl border bg-surface p-5">
      <h2 className="font-display text-3xl font-black">Google Sheet</h2>
      {sync && outdated && (
        <div className="flex gap-3 rounded-xl border border-warn/40 bg-warn/10 p-3 text-[14px]">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warn" />
          <p>
            <b>Tu Apps Script está desactualizado.</b> Pega el nuevo <code className="text-neon">Code.gs</code>, guarda y ve a Implementar › Gestionar
            implementaciones › lápiz (Editar) › Versión: <b>Nueva versión</b> › Implementar. La URL no cambia. Mientras tanto, tus comidas se guardan en este
            dispositivo y se suben al actualizar.
          </p>
        </div>
      )}
      <ol className="list-decimal space-y-1 pl-5 text-[14px] text-foreground/80">
        <li>Crea una Google Sheet en tu Drive.</li>
        <li>Extensiones › Apps Script › pega el contenido de <code className="text-neon">apps-script/Code.gs</code> del repositorio.</li>
        <li>Configuración del proyecto (engrane) › hasta abajo, “Propiedades de las secuencias de comandos” › Agregar propiedad: nombre <code className="text-neon">TOKEN</code>, valor una frase secreta › Guardar.</li>
        <li>Implementar › Nueva implementación › Aplicación web, con «Ejecutar como: Yo» y «Acceso: Cualquier persona».</li>
        <li>Copia la URL que termina en <code>/exec</code> y pégala aquí junto con tu TOKEN.</li>
        <li>Cada vez que cambie Code.gs: pégalo de nuevo y en Implementar › Gestionar implementaciones › Editar elige “Nueva versión”.</li>
      </ol>
      <a
        href="https://github.com/adielin1mx-coder/rutina/blob/main/apps-script/Code.gs"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-neon"
      >
        Ver Code.gs <ExternalLink className="size-3.5" />
      </a>

      <label className="block">
        <span className="text-[12.5px] font-semibold text-muted-foreground">URL del Web App</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/…/exec"
          className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-[14px] outline-none focus:border-neon"
        />
      </label>
      <label className="block">
        <span className="text-[12.5px] font-semibold text-muted-foreground">Token</span>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="La frase secreta que pusiste en TOKEN"
          className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-[14px] outline-none focus:border-neon"
        />
      </label>
      <p className="text-[12.5px] text-muted-foreground">La URL y el token se guardan solo en este navegador; nunca se suben al repositorio.</p>

      <div className="flex flex-wrap gap-2">
        <button onClick={connect} className="h-11 rounded-xl bg-neon px-5 font-semibold text-(--neon-ink)">
          {sync ? 'Guardar cambios' : 'Conectar'}
        </button>
        {sync && (
          <>
            <button onClick={() => void pull()} className="inline-flex h-11 items-center gap-2 rounded-xl border bg-surface-2 px-4 font-semibold">
              <RefreshCw className={status === 'syncing' ? 'size-4 animate-spin' : 'size-4'} /> Sincronizar ahora
            </button>
            <button
              onClick={() => {
                setSyncConfig(null);
                toast('Desconectado. Los datos siguen en este dispositivo.');
              }}
              className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 font-semibold text-muted-foreground"
            >
              <Link2Off className="size-4" /> Desconectar
            </button>
          </>
        )}
      </div>
      {sync && (
        <p className="text-[13px] text-muted-foreground">
          Estado: <b className="text-foreground">{STATUS[status]}</b>
          {lastSync && `. Última sincronización: ${new Date(lastSync).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`}
          {error && <span className="block text-destructive">{error}</span>}
        </p>
      )}
    </section>
  );
}
