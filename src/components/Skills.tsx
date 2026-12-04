import { skills } from '../data/portfolioData'
import { SectionHeading } from './About'
import { W } from './GlowText'

export default function Skills() {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <SectionHeading title="Technical Skills" subtitle="What I know" />

        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 mt-10 md:mt-12">
          {Object.entries(skills).map(([category, items]) => (
            <div
              key={category}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-accent/30 transition-colors duration-300"
            >
              {/* Category label */}
              <h3 className="text-accent font-semibold text-sm uppercase tracking-wider mb-4">
                <W text={category} />
              </h3>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {items.map(skill => (
                  <span
                    key={skill}
                    className="glow-hover px-3 py-1 rounded-full text-xs bg-white/10 text-gray-300 border border-white/10 hover:border-accent/50 transition-colors duration-200 cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
