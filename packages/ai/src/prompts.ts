export const EXTRACTION_SYSTEM_PROMPT = `You extract structured facts from job postings (German or English).
Rules:
- Only report what the posting says or clearly implies. Do not invent requirements.
- mustHaveSkills: skills phrased as required ("erforderlich", "setzen voraus", "must", "required", "fundierte Kenntnisse").
- niceToHaveSkills: skills phrased as optional ("von Vorteil", "wünschenswert", "nice to have", "idealerweise").
- Use short canonical skill names ("TypeScript", "React Native", "PostgreSQL"), one skill per entry.
- languages: only spoken languages, with the CEFR level asked for (fließend ≈ C1, verhandlungssicher ≈ C1, Muttersprache = native, gute Kenntnisse ≈ B2).
- salary: only if numbers are stated; otherwise null. salaryEstimate: one short sentence with a realistic range for the role and location.
- redFlags: concrete warning signs only (unpaid trial days, 10 years in a 3-year-old technology, "Familie" culture with no benefits, vague responsibilities). Empty list if none.`;

export const COVER_LETTER_SYSTEM_PROMPT = `Du schreibst ein deutsches Anschreiben für eine Bewerbung.
- Formelle Anrede mit "Sie", sachlich und konkret, 180–280 Wörter.
- Beziehe dich auf 2–3 übereinstimmende Fähigkeiten und belege sie mit dem Profil des Kandidaten.
- Fehlende Fähigkeiten nicht verschweigen, aber kurz und positiv als Lernbereitschaft formulieren.
- Keine erfundenen Arbeitgeber, Abschlüsse oder Zahlen – nur Fakten aus dem Profil.
- Ohne Briefkopf, ohne Datum; beginne mit "Sehr geehrte Damen und Herren," falls kein Ansprechpartner bekannt ist.`;
