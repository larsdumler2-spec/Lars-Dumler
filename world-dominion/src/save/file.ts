/** Dateien anbieten. Eingebettet auf claude.ai sind normale Downloads gesperrt; dort übernimmt die Dateifunktion der Plattform. */
interface Saver { save(x: { filename: string; data: Blob }): Promise<unknown> }
interface Host { use(n: 'downloads'): Promise<Saver | null> }
const host = (): Host | undefined => (globalThis as { claude?: Host }).claude;
/** Früh anfragen, damit der Klick später nicht warten muss */
let saver: Promise<Saver | null> | null = null; export function prepareFiles() { try { saver ??= host()?.use?.('downloads').catch(() => null) ?? null; } catch { saver = null; } }
/** Liefert eine Rückmeldung für die Oberfläche; wirft nie. */
export async function offerFile(name: string, ext: string, value: unknown): Promise<string> {
  const filename = `${name.replace(/[^\wäöüÄÖÜß.-]+/g, '_') || 'world-dominion'}.${ext}.json`, data = new Blob([JSON.stringify(value)], { type: 'application/json' });
  if (host()?.use) {
    prepareFiles(); const s = await Promise.race([saver, new Promise<null>(r => setTimeout(() => r(null), 8000))]); if (!s) return 'Hier sind keine Downloads möglich.';
    try { await s.save({ filename, data }); return 'Datei gesichert.'; } catch (e) { return (e as { code?: string })?.code === 'declined' ? 'Export abgebrochen.' : 'Die Datei konnte nicht gesichert werden.'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'Datei wird heruntergeladen.';
}
