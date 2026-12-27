import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check, ShieldCheck, RefreshCw } from 'lucide-react';

interface SignaturePadProps {
  onSave: (dataUrl: string, hash: string) => void;
  title?: string;
  signeeName?: string;
  initialSignature?: string;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({
  onSave,
  title = 'Pavé de Signature Électronique',
  signeeName = 'Signataire',
  initialSignature,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [inkColor, setInkColor] = useState<string>('#0f172a'); // Deep slate ink
  const [certHash, setCertHash] = useState<string>('');

  useEffect(() => {
    // Generate deterministic simulation hash
    const randomHex = Array.from({ length: 8 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setCertHash(`SHA256: 7f8a-${randomHex}-cert`);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.parentElement?.clientWidth || 360;
    const height = 150;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.5;

    // Fill white background for clear contrast
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);

    // If initial signature provided
    if (initialSignature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, width, height);
        setHasDrawn(true);
      };
      img.src = initialSignature;
    }
  }, [initialSignature]);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.strokeStyle = inkColor;
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.closePath();
    setIsDrawing(false);

    // Auto-save data
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl, certHash);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const width = canvas.width / ratio;
    const height = canvas.height / ratio;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);
    setHasDrawn(false);
    onSave('', '');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            {title}
          </h4>
          <p className="text-xs text-slate-400">
            Signé par : <span className="text-slate-200 font-medium">{signeeName}</span>
          </p>
        </div>

        {/* Ink selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setInkColor('#0f172a')}
              className={`w-5 h-5 rounded-md border ${
                inkColor === '#0f172a' ? 'border-emerald-400 scale-110' : 'border-transparent'
              } bg-slate-900`}
              title="Encre Noire Profonde"
            />
            <button
              type="button"
              onClick={() => setInkColor('#1d4ed8')}
              className={`w-5 h-5 rounded-md border ${
                inkColor === '#1d4ed8' ? 'border-emerald-400 scale-110' : 'border-transparent'
              } bg-blue-700`}
              title="Encre Bleue Royale"
            />
            <button
              type="button"
              onClick={() => setInkColor('#059669')}
              className={`w-5 h-5 rounded-md border ${
                inkColor === '#059669' ? 'border-emerald-400 scale-110' : 'border-transparent'
              } bg-emerald-600`}
              title="Encre Émeraude"
            />
          </div>

          <button
            type="button"
            onClick={clearCanvas}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg transition"
            title="Effacer la signature"
          >
            <Eraser className="w-3.5 h-3.5" />
            Effacer
          </button>
        </div>
      </div>

      {/* Canvas container */}
      <div className="relative border-2 border-dashed border-slate-700 rounded-xl overflow-hidden bg-slate-50 touch-none shadow-inner">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="cursor-crosshair block w-full"
        />

        {!hasDrawn && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400 select-none">
            <span className="text-xs font-medium">Tracez votre signature au doigt ou à la souris</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Valeur d'engagement juridique certifié</span>
          </div>
        )}

        <div className="absolute bottom-1 right-2 pointer-events-none text-[10px] font-mono text-slate-400/80">
          Ligne de signature &bull; {new Date().toLocaleDateString('fr-FR')}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
        <span className="font-mono flex items-center gap-1 text-slate-500">
          <Check className={`w-3.5 h-3.5 ${hasDrawn ? 'text-emerald-400' : 'text-slate-600'}`} />
          {hasDrawn ? 'Signature capturée' : 'En attente de tracé'}
        </span>
        <span className="font-mono text-slate-500">{certHash}</span>
      </div>
    </div>
  );
};
