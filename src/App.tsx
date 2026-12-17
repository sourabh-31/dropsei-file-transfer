import { useRef, useState } from "react";

let fileTransferPromise: Promise<typeof import("secure-file-transfer").fileTransfer> | null = null;

function getFileTransfer() {
  fileTransferPromise ??= import("secure-file-transfer").then((module) => module.fileTransfer);
  return fileTransferPromise;
}

function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [magnet, setMagnet] = useState("");
  const [password, setPassword] = useState("");
  const [receiveMagnet, setReceiveMagnet] = useState("");
  const [receivePassword, setReceivePassword] = useState("");
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState("");

  const sendFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setStatus("Preparing transfer…");
    try {
      const key = password || crypto.randomUUID();
      setPassword(key);
      const transfer = await getFileTransfer();
      setMagnet(await transfer.offer([file], key));
      setFileName(file.name);
      setStatus("Ready to share. Keep this page open during the transfer.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not prepare this file.");
    } finally {
      setBusy(false);
    }
  };

  const receiveFile = async () => {
    if (!receiveMagnet.trim() || !receivePassword) return;
    setBusy(true);
    setReceiving(true);
    setProgress(0);
    setStatus("Connecting to sender…");
    try {
      const transfer = await getFileTransfer();
      await transfer.download(receiveMagnet.trim(), receivePassword, {
        doSave: true,
        onProgress: (value) => setProgress(value),
      });
      setStatus("Download complete.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not download this file.");
    } finally {
      setReceiving(false);
      setBusy(false);
    }
  };

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1800);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Select and copy the text manually.");
    }
  };

  const inputClass = "transfer-input mt-2 w-full rounded-md border border-border-subtle bg-surface-strong px-4 py-3 text-sm text-foreground outline-none focus:border-accent-violet";
  const buttonClass = "cursor-pointer rounded-md bg-accent-violet px-5 py-3 font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <main className="carton-background min-h-screen px-5 py-10 text-foreground sm:px-10">
      <header className="mx-auto mb-10 max-w-4xl text-center">
        <h1 className="flex items-center justify-center gap-3 text-4xl font-bold tracking-tight">📦 Dropsei</h1>
        <p className="mt-3 text-lg">Simple peer-to-peer file transfer</p>
        <p className="text-sm text-muted">Encrypted transfer · Nothing stored on a server</p>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-5 text-center text-2xl font-bold">Send files</h2>
          <input ref={inputRef} type="file" className="hidden" onChange={(event) => sendFile(event.target.files?.[0])} />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); sendFile(event.dataTransfer.files[0]); }}
            className="flex min-h-56 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-faint px-6 text-center transition hover:border-accent-violet hover:bg-surface disabled:cursor-not-allowed"
          >
            <span className="text-xl font-bold">{fileName || "Drop files here"}</span>
            <span className="mt-2 text-sm text-muted">or click to choose a file</span>
          </button>
          {fileName && <p className="mt-3 text-sm text-muted">Link is ready to share.</p>}

          {magnet ? (
            <div className="mt-5 space-y-4 rounded-lg bg-surface p-4">
              <label className="block text-sm">Transfer link<textarea readOnly value={magnet} className={`${inputClass} h-20 resize-none font-sans text-xs`} /></label>
              <button onClick={() => copy(magnet, "link")} className={buttonClass}>{copied === "link" ? "Copied!" : "Copy link"}</button>
              <label className="block text-sm">Encryption key<input readOnly value={password} className={`${inputClass} font-sans text-xs`} /></label>
              <button onClick={() => copy(password, "key")} className={buttonClass}>{copied === "key" ? "Copied!" : "Copy key"}</button>
              <p className="text-xs text-muted">Share the key privately and keep this page open until the receiver finishes.</p>
            </div>
          ) : (
            <label className="mt-5 block text-sm">Encryption key <span className="text-muted">(optional)</span>
              <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Generated automatically if blank" className={inputClass} />
            </label>
          )}
        </section>

        <section className="md:border-l md:border-border-subtle md:pl-10">
          <h2 className="mb-5 text-center text-2xl font-bold">Receive files</h2>
          <label className="block text-sm">Transfer link<textarea value={receiveMagnet} onChange={(event) => setReceiveMagnet(event.target.value)} placeholder="Paste the magnet link" className={`${inputClass} h-32 resize-y font-sans text-xs`} /></label>
          <label className="mt-4 block text-sm">Encryption key<input value={receivePassword} onChange={(event) => setReceivePassword(event.target.value)} placeholder="Paste the sender’s key" className={inputClass} /></label>
          <button onClick={receiveFile} disabled={busy || !receiveMagnet.trim() || !receivePassword} className={`${buttonClass} mt-5 w-full`}>{busy ? "Downloading…" : "Download file"}</button>
          {receiving && <div className="mt-4 rounded-lg bg-surface p-4">
            <div className="mb-2 flex justify-between text-sm text-muted"><span>Receiving file</span><span>{Math.round(progress * 100)}%</span></div>
            <div role="progressbar" aria-label="Download progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} className="h-2 w-full overflow-hidden rounded-full bg-surface-strong">
              <div className="h-full rounded-full bg-accent-violet transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <p className="mt-3 text-xs text-muted">The browser temporarily stores data and saves the file after transfer completes. Keep both pages open.</p>
          </div>}
        </section>
      </div>
      {status && <p role="status" aria-live="polite" className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted">{status}</p>}
    </main>
  );
}

export default App;
