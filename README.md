# Bastion
Ein lokaler Bewerbungscheck zur Selbsteinschätzung. Pro Zeile eine Anforderung oder eine konkrete Erfahrung eingeben. Das Sprachmodell ordnet Anforderungen nummerierten Aussagen zu. Der Server übernimmt ausschließlich wörtliche Profilbelege, berechnet den Anteil der zugeordneten Anforderungen und wählt bis zu drei verschiedene Originalaussagen für den Lebenslauf. Markdown-Export direkt im Browser.

## Auf diesem Windows-Rechner
Im Projektordner mit Node.js 22 oder neuer ausführen:

    node start.mjs

Danach http://127.0.0.1:8787 öffnen. Strg+C beendet Web- und Modellserver. Die vorkonfigurierte CPU-Laufzeit und die Modelldatei liegen lokal in `.runtime` und gehören nicht ins Git-Repository.

## Modell und Laufzeit auf einem anderen Rechner einrichten
- Eine für die Zielhardware passende [llama.cpp-Version](https://github.com/ggml-org/llama.cpp/releases) installieren. Für einen Intel-Mac muss der Build x86_64 unterstützen.
- Ein kompatibles Instruct-Modell im GGUF-Format ablegen. Die Demo verwendet die bereits auf diesem Rechner vorhandene Datei für Qwen2.5-3B-Instruct (2,10 GB), lokal zusätzlich unter `.runtime/Qwen2.5-3B-Instruct.gguf` verlinkt. Auf anderen Rechnern kann eine eigene GGUF-Datei über MODEL_PATH gewählt werden.
- Auf macOS erwartet `node start.mjs` den Befehl `llama-server` im PATH. Unter Windows wird `.runtime/bin/llama-server.exe` erwartet. Mit `LLAMA_SERVER` und `MODEL_PATH` können die Pfade überschrieben werden. Der mitgelieferte Startbefehl verwendet CPU-Inferenz.
- Optional einen bereits laufenden, lokalen OpenAI-kompatiblen Server mit Unterstützung für JSON-Schema nutzen. `LLM_URL` auf dessen Basisadresse mit abschließendem `/v1/` setzen und `node server.mjs` ausführen. Bastion verwendet das erste unter `/models` gemeldete Modell.

## Umfang und Grenzen
Vorausgefülltes, fiktives Beispiel. Maximal 12 Anforderungen, 20 Profilpunkte und insgesamt 6000 Zeichen. Der Nutzer wählt den Anforderungsteil einer Anzeige selbst aus. Zuordnungen sind Modellvorschläge und können falsch sein. Ein fehlender Beleg sagt nichts darüber aus, ob jemand eine Kompetenz besitzt. Der Prozentwert gewichtet alle Anforderungen gleich. Keine Jobsuche, Bewerberrangliste oder automatische Bewerbung. Keine Cloud-API, Datenbank oder Telemetrie. Web- und Modellserver sind an die Loopback-Adresse gebunden. Die App speichert keine Eingaben. Heruntergeladene Berichte verbleiben auf dem Gerät.


## Einstieg fürs Team
1. Repository klonen und den Projektordner öffnen.
2. Node.js 22 oder neuer und den lokalen Modellserver wie oben beschrieben einrichten. Für den reinen API-Test reicht Node.js (`node --test server.test.mjs`).
3. Für die Demo `node start.mjs` ausführen und im Browser http://127.0.0.1:8787 öffnen.
4. Eine Anforderung pro Zeile und die eigenen Erfahrungen eintragen. Optional „Zweite Stelle vergleichen“ öffnen. „Stelle prüfen“ zeigt Belege, offene Punkte und Fragen zum Üben fürs Gespräch.

Inspiriert von [Career Ops](https://github.com/career-ops-hq/career-ops). Bastion verwendet eine eigenständige Implementierung. Modelldateien, persönliche Profile und Laufzeitprotokolle sind im bereitgestellten Stand nicht enthalten.
