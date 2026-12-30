export default function UploadItem({ item, onRetry }) {
  return (
    <li className="glass p-1 text-xs">
      {/* local blob preview, not a remote asset */}
      <img src={item.preview} alt={item.file.name} className="aspect-square w-full object-contain" />
      {item.error ? <p className="text-racing">{item.error} <button type="button" className="underline" onClick={onRetry}>Retry</button></p>
        : <><progress value={item.progress} max="100" className="h-1 w-full accent-red-600" aria-label="Upload progress" /><p>{item.done ? "Done" : `${item.progress}%`}</p></>}
    </li>
  );
}
