"use client"
// DRAFT for flow-os/components/routines/exa-gallery-orbs.tsx. Not compiled; adjust paths to Flow OS.
import roster from "@/public/exo-orbs/characters/roster.json" // or fetch("/exo-orbs/roster.json") if JSON imports are off

type Orb = (typeof roster.characters)[number]

export function ExaGalleryOrbs({ onPick }: { onPick?: (orb: Orb) => void }) {
    return (
        <section className="mb-6">
            <h2 className="text-sm font-semibold text-white mb-3">Exo characters</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
                {roster.characters.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        onClick={() => onPick?.(c)}
                        className="glass-card rounded-2xl p-4 text-left hover:border-white/30 transition-all"
                    >
                        <img src={`/exo-orbs/characters/svg/${c.id}.svg`} alt={c.name} className="h-28 mx-auto bg-white rounded-lg" />
                        <div className="mt-2 text-sm font-semibold text-white">{c.name}</div>
                        <div className="text-[11px] text-zinc-400">{c.department}</div>
                        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-zinc-500">
                            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: c.color.base }} />
                            {c.color.name}
                        </div>
                    </button>
                ))}
            </div>
        </section>
    )
}
