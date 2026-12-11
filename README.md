# Bastion
**A private job comparison tool for applicants. Built with Llama.**

Compare one or two sets of job requirements against your own experience. Bastion shows the exact profile sentence suggested for each requirement and flags gaps. Use the evidence to prepare interview examples or download a Markdown report. The demo interface and exported reports are in English.

[Read the one-page English pitch (PDF)](output/pdf/Bastion-Pitch-EN.pdf)

## Use in a browser
Open [the public app](https://bastion-job-check.vercel.app). Paste a public job URL or switch to pasted text. Choose a PDF with selectable text, DOCX, TXT or Markdown CV and review the extracted experience. The file is parsed in your browser. The browser starts with a local keyword comparison, with optional on-device Llama in Analysis options. The optional model download is about 808 MB and needs sufficient memory. Native Llama remains available in the installed app.

The public URL reader receives only the job link. Pasted job text, CV content, prompts and results are processed on the device. Standard hosting and job-site requests reveal network metadata such as an IP address. No analytics or cloud model is used. Profile storage is opt-in. Avoid shared-device storage for private CVs.

## Run locally
1. Install Node.js 22+ and a native [llama.cpp release](https://github.com/ggml-org/llama.cpp/releases) for your operating system and CPU. On macOS or Linux, put `llama-server` on PATH. On Windows, extract the runtime including its DLLs to `.runtime/bin/`, or set `LLAMA_SERVER` to the executable path.
2. Clone this repository and run the following in its folder:

       npm ci
       node scripts/get-model.mjs
       node start.mjs

3. Open http://127.0.0.1:8787 on the same machine. Ctrl+C stops the servers. The first download needs internet. Once the model and runtime are installed, the demo runs without a cloud account or an inference API key.

The default is Meta Llama 3.2 1B Instruct, using [bartowski's Q4_K_M GGUF](https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF). The setup script pins the model revision and verifies its SHA-256. The weights are downloaded separately. See the [Meta model card and terms](https://huggingface.co/meta-llama/Llama-3.2-1B-Instruct). For a different model, set `MODEL_PATH` to a compatible GGUF. The bundled launcher uses CPU inference. AMD acceleration and Intel Mac performance have not been tested.

## What stays on the device
The browser sends the profile and requirements to the Node server on loopback. Node calls llama.cpp on loopback. The model returns statement numbers. Node looks up the original evidence sentences, calculates coverage and selects up to three distinct original statements. Model choices can be wrong. Users should check each match and decide which gaps matter. A coverage percentage weights every requirement equally and does not estimate hiring odds.

Bastion has no application database or telemetry. Saving a profile is optional and stores it in this browser until you select **Forget saved profile**. Link imports contact the job site or its public Greenhouse API. Your profile is never included in those requests. Exporting a report saves a file locally. The repository contains synthetic examples only. The optional `LLM_URL` setting accepts a loopback HTTP endpoint with OpenAI-compatible JSON Schema support (base URL ending in `/v1/`).

## Run the demo
- Paste a public HTTPS job URL, choose **Full job posting** and paste the text, or enter requirements manually. **Check fit** imports and analyzes in one step. **Preview requirements** lets you edit the extracted lines first. Enter one experience statement per line. Up to 12 requirements per job, 20 profile statements and 6,000 characters per job/profile pair.
- Expand **Compare a second role** to enter a second role. Select **Check fit**.
- Review matched quotes, missing evidence and interview prompts. Select **Download report** for a Markdown report.

Run the API contract test with `node --test server.test.mjs`. It uses a model stub and needs no downloaded weights.

Inspired by [Career Ops](https://github.com/career-ops-hq/career-ops). Bastion is an independent implementation.

With Bastion and the default Llama model running, use `node scripts/test-local-llama.mjs` for a live English smoke test against the local model.
A conservative word-overlap check can discard a model-selected quote if it shares no meaningful term with the requirement. This reduces unrelated matches and can miss valid paraphrases. Confirm matches and gaps yourself.

## Import limits
The reader supports standard HTML pages, JobPosting structured data and public Greenhouse links. It looks for English or German qualification headings and relevant wording. Up to 12 original lines are selected per role. If there are more, the preview shows the total found. Pages that require JavaScript, a login, or block the reader may need the paste-text fallback. Importing two roles reuses one profile. No applications are sent.

Run the offline import and HTTP contract tests with `npm test`.
