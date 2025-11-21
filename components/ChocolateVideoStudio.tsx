'use client';

import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import Storyboard from './Storyboard';

type Scene = {
  id: string;
  label: string;
  duration: number;
  description: string;
  overlayTemplate: (inputs: OverlayInputs) => string;
};

type OverlayInputs = {
  heroLine: string;
  supportingLine: string;
  cta: string;
};

const SCENES: Scene[] = [
  {
    id: 'intro',
    label: 'Emotive Hook',
    duration: 3.4,
    description: 'Macro swirl of molten chocolate contrasted with matte cocoa powder particles.',
    overlayTemplate: ({ heroLine }) => heroLine
  },
  {
    id: 'texture',
    label: 'Texture Reveal',
    duration: 2.6,
    description: 'Camera sweeps over a chocolate bar cracking, showing glossy layers.',
    overlayTemplate: ({ supportingLine }) => supportingLine
  },
  {
    id: 'ritual',
    label: 'Ritual Moment',
    duration: 3.2,
    description: 'Hands cradle the bar; latte art steam drifts upward synchronised with camera tilt.',
    overlayTemplate: ({ supportingLine }) => supportingLine
  },
  {
    id: 'cta',
    label: 'CTA Beat Drop',
    duration: 2.8,
    description: 'Logo lockup over cocoa dust burst, synced with percussive audio sting.',
    overlayTemplate: ({ cta }) => cta
  }
];

const TOTAL_DURATION = SCENES.reduce((acc, scene) => acc + scene.duration, 0);

const recorderMimeTypes = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
  'video/mp4'
];

function resolveSceneByTime(time: number) {
  let accumulated = 0;
  for (const scene of SCENES) {
    accumulated += scene.duration;
    if (time <= accumulated) {
      return scene;
    }
  }
  return SCENES[SCENES.length - 1];
}

export default function ChocolateVideoStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number | null>(null);
  const [heroLine, setHeroLine] = useState('Indulge in molten midnight bliss.');
  const [supportingLine, setSupportingLine] = useState(
    'Hand-tempered cacao, crafted for every slow, cinematic bite.'
  );
  const [cta, setCta] = useState('Taste the ritual. #MadeOfMidnight');
  const [flavorTone, setFlavorTone] = useState<'dark' | 'milk' | 'white'>('dark');
  const [recording, setRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const autoStopTimerRef = useRef<NodeJS.Timeout | null>(null);

  const palette = useMemo(() => {
    switch (flavorTone) {
      case 'milk':
        return {
          primary: '#8a4b20',
          highlight: '#f9ddb4',
          accent: '#f7a832'
        };
      case 'white':
        return {
          primary: '#caa77e',
          highlight: '#fff4e6',
          accent: '#f3caa5'
        };
      default:
        return {
          primary: '#3b1a11',
          highlight: '#f1a75c',
          accent: '#f4c987'
        };
    }
  }, [flavorTone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;

    const setSize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.scale(ratio, ratio);
    };

    setSize();
    const handleResize = () => setSize();
    window.addEventListener('resize', handleResize);

    const render = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = (timestamp - startTimeRef.current) / 1000;
      const t = elapsed % TOTAL_DURATION;
      setProgress((elapsed % TOTAL_DURATION) / TOTAL_DURATION);

      context.clearRect(0, 0, width, height);

      // background gradient swirl
      const gradient = context.createRadialGradient(
        width * 0.3 + Math.sin(t * 0.8) * 80,
        height * 0.4 + Math.cos(t * 0.6) * 60,
        width * 0.1,
        width / 2,
        height / 2,
        width
      );
      gradient.addColorStop(0, palette.highlight);
      gradient.addColorStop(0.45, palette.accent);
      gradient.addColorStop(1, palette.primary);
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      // chocolate ribbons
      for (let i = 0; i < 5; i++) {
        const amplitude = 40 + i * 12;
        const offset = t * (0.3 + i * 0.08);
        context.beginPath();
        context.moveTo(0, height / 2);
        for (let x = 0; x <= width; x += 12) {
          const y =
            height / 2 +
            Math.sin((x + offset * 120) / (70 - i * 4)) * amplitude * Math.sin(t * 0.6 + i);
          context.lineTo(x, y);
        }
        const alpha = 0.35 - i * 0.05;
        context.strokeStyle = `rgba(18, 9, 5, ${alpha})`;
        context.lineWidth = 22 - i * 3;
        context.lineCap = 'round';
        context.stroke();
      }

      // overlay text per scene
      const scene = resolveSceneByTime(t);
      const overlay = scene.overlayTemplate({ heroLine, supportingLine, cta });
      context.fillStyle = 'rgba(12, 6, 4, 0.45)';
      context.fillRect(36, height - 200, width - 72, 160);
      context.font = '700 48px Archivo, sans-serif';
      context.fillStyle = 'rgba(255, 255, 255, 0.92)';
      wrapText(context, overlay, 56, height - 128, width - 112, 48);

      // dust particles
      for (let i = 0; i < 45; i++) {
        const angle = (i / 45) * Math.PI * 2 + elapsed * 0.2;
        const radius = 60 + (i % 10) * 10 + Math.sin(elapsed + i) * 5;
        const x = width / 2 + Math.cos(angle) * radius;
        const y = height * 0.35 + Math.sin(angle * 1.6) * radius * 0.4;
        context.fillStyle = `rgba(255, 235, 205, ${0.12 + (i % 5) * 0.03})`;
        context.beginPath();
        context.arc(x, y, (i % 5) + 1, 0, Math.PI * 2);
        context.fill();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      startTimeRef.current = null;
    };
  }, [heroLine, supportingLine, cta, palette]);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const selectMimeType = () => {
    for (const type of recorderMimeTypes) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return '';
  };

  const resetRecorder = () => {
    if (recorderRef.current?.state !== 'inactive') {
      recorderRef.current?.stop();
    }
    recorderRef.current = null;
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  };

  const startRecording = async () => {
    setError(null);
    const canvas = canvasRef.current;
    if (!canvas) {
      setError('Canvas unavailable. Refresh and try again.');
      return;
    }
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    try {
      const stream = canvas.captureStream(60);
      const mimeType = selectMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setFileSize(`${(blob.size / (1024 * 1024)).toFixed(2)} MB`);
        setRecording(false);
      };
      recorder.onerror = () => {
        setError('Recording failed. Try again or switch browsers.');
        setRecording(false);
      };
      setRecording(true);
      startTimeRef.current = null;
      recorder.start();
      autoStopTimerRef.current = setTimeout(() => stopRecording(), TOTAL_DURATION * 1000);
    } catch (err) {
      setError('MediaRecorder unavailable. Use Chrome/Edge desktop for exports.');
      setRecording(false);
    }
  };

  const stopRecording = () => {
    if (!recorderRef.current) return;
    if (recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  };

  const progressPercent = Math.min(progress * 100, 100);

  return (
    <div className="main-grid">
      <motion.section
        className="panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <h2>Creative Direction</h2>
        <div className="controls">
          <div className="control-group">
            <label htmlFor="heroLine">Hero Line</label>
            <textarea
              id="heroLine"
              value={heroLine}
              onChange={(event) => setHeroLine(event.target.value)}
            />
          </div>
          <div className="control-group">
            <label htmlFor="supportingLine">Supporting Copy</label>
            <textarea
              id="supportingLine"
              value={supportingLine}
              onChange={(event) => setSupportingLine(event.target.value)}
            />
          </div>
          <div className="control-group">
            <label htmlFor="cta">Call-to-Action</label>
            <input id="cta" value={cta} onChange={(event) => setCta(event.target.value)} />
          </div>
          <div className="control-group">
            <label htmlFor="flavorTone">Flavor Tone</label>
            <select
              id="flavorTone"
              value={flavorTone}
              onChange={(event) => setFlavorTone(event.target.value as typeof flavorTone)}
            >
              <option value="dark">Dark 70%</option>
              <option value="milk">Milk & caramel</option>
              <option value="white">White raspberry</option>
            </select>
          </div>
        </div>
        <motion.button
          className="cta-button"
          onClick={recording ? stopRecording : startRecording}
          disabled={recording && !recorderRef.current}
          whileTap={{ scale: 0.98 }}
        >
          {recording ? 'Stop & Finalize' : 'Record 12s UGC Cut'}
        </motion.button>

        <div style={{ marginTop: '1.5rem' }}>
          <div
            style={{
              height: 6,
              background: 'rgba(255,255,255,0.08)',
              borderRadius: 999,
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                background: 'linear-gradient(90deg, var(--accent), var(--accent-2))',
                height: '100%',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            Loop progress preview · {TOTAL_DURATION.toFixed(1)}s master cut
          </p>
        </div>

        {error && <span className="status-chip error">{error}</span>}
        {downloadUrl && !error && (
          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.65rem' }}>
            <span className="status-chip success">
              Export ready · {fileSize ?? 'processing…'}
            </span>
            <a className="cta-button" href={downloadUrl} download="chocolate-ugc.webm">
              Download WebM
            </a>
          </div>
        )}
      </motion.section>

      <motion.section
        className="panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut', delay: 0.12 }}
      >
        <h2>Live Scene Composer</h2>
        <div className="canvas-container">
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
          <div className="canvas-overlay" />
        </div>
        <div className="timeline">
          {SCENES.map((scene) => (
            <div key={scene.id} className="timeline-item">
              <strong>
                {scene.label} · {scene.duration.toFixed(1)}s
              </strong>
              <span>{scene.description}</span>
              <span style={{ color: 'var(--accent-2)' }}>
                Overlay: {scene.overlayTemplate({ heroLine, supportingLine, cta })}
              </span>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: 'easeOut', delay: 0.2 }}
      >
        <h2>Story Framework</h2>
        <Storyboard heroLine={heroLine} supportingLine={supportingLine} cta={cta} />
      </motion.section>
    </div>
  );
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let drawY = y;

  for (const word of words) {
    const testLine = `${line}${word} `;
    const testWidth = context.measureText(testLine).width;
    if (testWidth > maxWidth && line !== '') {
      context.fillText(line, x, drawY);
      line = `${word} `;
      drawY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line.trim(), x, drawY);
}
