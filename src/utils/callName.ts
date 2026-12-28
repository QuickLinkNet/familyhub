interface Named { id: string; name: string }

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

/** Rufname je Person: der Vorname. Heißen zwei gleich, kommt der Anfang vom Nachnamen dazu, zur Not der ganze Name. */
export function callNames(people: readonly Named[]): Map<string, string> {
  const withLast = (name: string) => {
    const parts = name.trim().split(/\s+/);
    return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
  };
  const alone = (person: Named, short: (name: string) => string) =>
    people.every(other => other.id === person.id || short(other.name) !== short(person.name));
  return new Map(people.map(person => [person.id,
    alone(person, firstName) ? firstName(person.name) : alone(person, withLast) ? withLast(person.name) : person.name.trim()]));
}
