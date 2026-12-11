# Bastion
**A private job comparison tool for applicants. Built with Llama.**

Compare one or two sets of job requirements against your own experience. Bastion shows the exact profile sentence suggested for each requirement and flags gaps. Use the evidence to prepare interview examples or download a Markdown report. The demo interface is in German.

[Read the one-page English pitch (PDF)](output/pdf/Bastion-Pitch-EN.pdf)

## Run locally
1. Install Node.js 22+ and a native [llama.cpp release](https://github.com/ggml-org/llama.cpp/releases) for your operating system and CPU. On macOS or Linux, put `llama-server` on PATH. On Windows, extract the runtime including its DLLs to `.runtime/bin/`, or set `LLAMA_SERVER` to the executable path.
2. Clone this repository and run the following in its folder:

       node scripts/get-model.mjs
       node start.mjs

3. Open http://127.0.0.1:8787 on the same machine. Ctrl+C stops the servers. The first download needs internet. Once the model and runtime are installed, the demo runs without a cloud account or an inference API key.

The default is Meta Llama 3.2 1B Instruct, using [bartowski's Q4_K_M GGUF](https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF). The setup script pins the model revision and verifies its SHA-256. The weights are downloaded separately. See the [Meta model card and terms](https://huggingface.co/meta-llama/Llama-3.2-1B-Instruct). For a different model, set `MODEL_PATH` to a compatible GGUF. The bundled launcher uses CPU inference. AMD acceleration and Intel Mac performance have not been tested.

## What stays on the device
The browser sends the profile and requirements to the Node server on loopback. Node calls llama.cpp on loopback. The model returns statement numbers. Node looks up the original evidence sentences, calculates coverage and selects up to three distinct original statements. Model choices can be wrong. Users should check each match and decide which gaps matter. A coverage percentage weights every requirement equally and does not estimate hiring odds.

Bastion has no application database or telemetry. Exporting a report saves a file locally. The repository contains synthetic examples only. The optional `LLM_URL` setting accepts a loopback HTTP endpoint with OpenAI-compatible JSON Schema support (base URL ending in `/v1/`).

## Run the demo
- Enter one requirement and one experience statement per line in their respective fields. Up to 12 requirements per job, 20 profile statements and 6,000 characters per job/profile pair.
- Expand **Zweite Stelle vergleichen** to enter a second role. Select **Stelle prüfen**.
- Review matched quotes, missing evidence and interview prompts. Select **Bericht herunterladen** for a Markdown report.

Run the API contract test with `node --test server.test.mjs`. It uses a model stub and needs no downloaded weights.

Inspired by [Career Ops](https://github.com/career-ops-hq/career-ops). Bastion is an independent implementation.

With Bastion and the default Llama model running, use `node scripts/test-local-llama.mjs` for a live English and German smoke test against the local model.
A conservative word-overlap check can discard a model-selected quote if it shares no meaningful term with the requirement. This reduces unrelated matches and can miss valid paraphrases. Confirm matches and gaps yourself.
