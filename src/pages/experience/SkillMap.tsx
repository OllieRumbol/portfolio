import { useState } from "react";
import { Link as RouterLink } from "react-router";
import type { Place, Skill } from "@/types/content";
import styles from "@/pages/experience/SkillMap.module.css";

type SkillMapProps = {
  skills: Skill[];
  // Where each place links to, in the order the map shows them.
  places: Record<Place, string>;
  // The line under the groups, after the word "Dashed".
  keyText: string;
};

// A lit place is a link to that work. A section of this page is a plain link; the
// Projects page needs the router, as every link between pages does.
function PlaceLink({ place, href }: { place: Place; href: string }) {
  if (href.startsWith("#")) {
    return (
      <a className={styles.lit} href={href}>
        {place}
      </a>
    );
  }

  return (
    <RouterLink className={styles.lit} to={href}>
      {place}
    </RouterLink>
  );
}

function groupsOf(skills: Skill[]) {
  const groups: Skill["group"][] = [];
  for (const skill of skills) {
    if (!groups.includes(skill.group)) groups.push(skill.group);
  }
  return groups;
}

// The skill map, from .ex-where and .ex-groups in experience.html. Choosing a skill lights
// the places where it was used, and only a lit place is a link (spec section 6.1.4, plan
// section 7.2 test 24). A skill used in no work on this site is dashed, and cannot be
// chosen. The first skill that can be chosen is chosen at the start, so the map is never
// empty, with or without JavaScript.
export function SkillMap({ skills, places, keyText }: SkillMapProps) {
  const choosable = skills.filter((skill) => skill.usedAt.length > 0);
  const [chosenName, setChosenName] = useState(choosable[0]?.name);
  const chosen = choosable.find((skill) => skill.name === chosenName);
  const lit = chosen?.usedAt ?? [];
  // Object.keys gives strings; the keys of a Record<Place, string> are places.
  const allPlaces = Object.keys(places) as Place[];

  return (
    <>
      {/* The places stay in view only while the skills scroll past, so they stop above
          the key. */}
      <div>
        <div className={styles.where}>
          <p className={styles.line} aria-live="polite">
            {chosen ? (
              <>
                <b>{chosen.name}</b>
                {`: used at ${lit.length} ${lit.length === 1 ? "place" : "places"}.`}
              </>
            ) : (
              "Choose a skill below."
            )}
          </p>
          <div className={styles.places}>
            {allPlaces.map((place) =>
              lit.includes(place) ? (
                <PlaceLink key={place} place={place} href={places[place]} />
              ) : (
                <span key={place} className={styles.unlit}>
                  {place}
                </span>
              ),
            )}
          </div>
        </div>
        <div className={styles.groups}>
          {groupsOf(skills).map((group) => (
            <div key={group} className={styles.group}>
              <h3>{group}</h3>
              <div className={styles.skills}>
                {skills
                  .filter((skill) => skill.group === group)
                  .map((skill) =>
                    skill.usedAt.length > 0 ? (
                      <button
                        key={skill.name}
                        type="button"
                        aria-pressed={skill.name === chosenName}
                        onClick={() => setChosenName(skill.name)}
                      >
                        {skill.name}
                      </button>
                    ) : (
                      <span key={skill.name}>{skill.name}</span>
                    ),
                  )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className={styles.key}>
        <span>Dashed</span> {keyText}
      </p>
    </>
  );
}
