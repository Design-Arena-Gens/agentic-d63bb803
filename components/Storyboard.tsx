'use client';

type StoryboardProps = {
  heroLine: string;
  supportingLine: string;
  cta: string;
};

const audioPrompts = [
  {
    title: 'Opening Atmosphere',
    cue: 'Soft Foley of cocoa dust, distant cafe murmur, low-pass filtered for depth.'
  },
  {
    title: 'Texture Swell',
    cue: 'Layered crackle synced to chocolate snap, rising synth pad hitting at 0:05.'
  },
  {
    title: 'Sip Moment',
    cue: 'Moody lo-fi beat, introduce heartbeat-bpm percussion as latte steam fades.'
  },
  {
    title: 'Call-to-Action Hit',
    cue: 'Percussive impact, reverse swell, and whispered vocal sample echoing the CTA.'
  }
];

export default function Storyboard({ heroLine, supportingLine, cta }: StoryboardProps) {
  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <section style={{ display: 'grid', gap: '0.85rem' }}>
        <h3 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.16em' }}>
          Narrative Script
        </h3>
        <div
          style={{
            display: 'grid',
            gap: '0.75rem',
            background: 'rgba(0,0,0,0.42)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: '1.25rem'
          }}
        >
          <ScriptLine label="Hook" content={heroLine} tempo="00:00 - 00:03" />
          <ScriptLine label="Texture" content={supportingLine} tempo="00:03 - 00:07" />
          <ScriptLine label="Desire" content="Camera caresses the bar, micro chocolate shards sparkle." tempo="00:07 - 00:10" />
          <ScriptLine label="CTA" content={cta} tempo="00:10 - 00:12" />
        </div>
      </section>

      <section style={{ display: 'grid', gap: '0.75rem' }}>
        <h3 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.16em' }}>
          Audio Direction
        </h3>
        <div
          style={{
            display: 'grid',
            gap: '1rem',
            background: 'rgba(0,0,0,0.35)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16,
            padding: '1.25rem'
          }}
        >
          {audioPrompts.map((prompt) => (
            <div key={prompt.title} style={{ display: 'grid', gap: '0.35rem' }}>
              <strong style={{ color: 'var(--accent-2)', letterSpacing: '0.12em' }}>
                {prompt.title}
              </strong>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{prompt.cue}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: 'grid', gap: '0.75rem' }}>
        <h3 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.16em' }}>
          Shot Checklist
        </h3>
        <ul
          style={{
            margin: 0,
            paddingLeft: '1.2rem',
            display: 'grid',
            gap: '0.4rem',
            listStyle: 'disc'
          }}
        >
          <li style={{ color: 'var(--text-muted)' }}>
            Macro lens pour shot with backlit warm bounce light.
          </li>
          <li style={{ color: 'var(--text-muted)' }}>
            120fps crack reveal with tight depth of field and spark capture.
          </li>
          <li style={{ color: 'var(--text-muted)' }}>
            Lifestyle insert: hands, minimal jewelry, ceramic mug steam.
          </li>
          <li style={{ color: 'var(--text-muted)' }}>
            Lockup with brandmark + cocoa dust burst in camera.
          </li>
        </ul>
      </section>
    </div>
  );
}

function ScriptLine({
  label,
  content,
  tempo
}: {
  label: string;
  content: string;
  tempo: string;
}) {
  return (
    <div
      style={{
        display: 'grid',
        gap: '0.35rem',
        padding: '0.85rem 1rem',
        background: 'rgba(255,255,255,0.04)',
        borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.08)'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
          fontSize: '0.7rem',
          color: 'var(--accent-2)'
        }}
      >
        <span>{label}</span>
        <span>{tempo}</span>
      </div>
      <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>{content}</p>
    </div>
  );
}
