import { experienceIntro, roles } from "@/data/experience";

/**
 * The full experience as plain text, for anyone who wants the detail behind the career laptop:
 * one row per role, each opening with the native disclosure (no script, no animation). The
 * current role starts open.
 */
export function Experience() {
  return (
    <section className="section bg-basalt text-on-dark xp" id="experience" aria-labelledby="experience-title">
      <div className="wrap grid grid-cols-12 gap-y-7 wide:gap-x-7">
        <h2 id="experience-title" className="col-span-full text-[clamp(28px,2.6vw,38px)] text-on-dark-muted wide:col-span-3">
          Experience
        </h2>
        <div className="col-span-full wide:col-span-9 wide:col-start-4">
          <p className="xp-intro">{experienceIntro}</p>
          <ul className="xp-list">
            {roles.map((role) => (
              <li key={role.id}>
                <details open={role.defaultOpen}>
                  <summary>
                    <span className="xp-years">{role.years}</span>
                    <span className="xp-co">
                      <b>{role.company}</b>
                      <span>{role.title}</span>
                    </span>
                    <span className="xp-toggle" aria-hidden="true" />
                  </summary>
                  <div className="xp-body">
                    <p>{role.summary}</p>
                    <ul>
                      {role.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
