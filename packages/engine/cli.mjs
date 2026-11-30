import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { readJson } from "./sources.mjs";
import { approveRun, approvedRun, closerMarkdown, closerNotes, deliveryRun, exportNotes, prepareCase, reviewedRun } from "./workflow.mjs";
import { proposeCase, proposeSemanticCase } from "./proposal.mjs";
import { evaluate } from "./evaluate.mjs";

const templates = new URL("../templates/", import.meta.url);
const compositor = new URL("dist/index.js", templates);
const rasterizer = fileURLToPath(new URL("rasterize.py", import.meta.url));
import { closerSections, validateCloserScript } from "./closer-script.mjs";

const usage = [
  "pnpm engine propose --case <insumos.json> --run <nova-proposta> [--semantic [--product <nome>]]",
  "pnpm engine prepare --case <caso.json> --run <nova-execução> [--draft]",
  "pnpm engine preview --run <execução> --out <nova-pasta> [--browser <executável>]",
  "pnpm engine deliver --run <execução> --out <nova-pasta> [--browser <executável>]",
  "pnpm engine approve --run <execução> --digest <hash-da-revisão> --by <operador>",
  "pnpm engine build --run <execução> --out <nova-pasta> [--browser <executável>]",
  "pnpm engine closer --deck <deck.json> --script <roteiro.json> --out <nova-pasta>",
  "pnpm engine render --slides <slides.json> --out <nova-pasta> [--browser <executável>]",
  "pnpm engine eval --corpus <golden.json> --out <nova-pasta>",
].join("\n");

function run(command, args, label, timeout) {
  const result = spawnSync(command, args, { encoding: "utf8", windowsHide: true, timeout });
  if (result.error || result.status !== 0) {
    const details = result.error?.message ?? result.stderr?.trim() ?? "";
    throw new Error(`${label} falhou${details ? ": " + details : "."}`);
  }
}

function browserPath(custom) {
  if (custom) return custom;
  if (process.platform === "win32") {
    const chrome = join(process.env.ProgramFiles ?? "C:/Program Files", "Google/Chrome/Application/chrome.exe");
    const edge = join(process.env["ProgramFiles(x86)"] ?? "C:/Program Files (x86)", "Microsoft/Edge/Application/msedge.exe");
    return [chrome, edge].find(existsSync) ?? "chrome.exe";
  }
  return process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "chromium";
}

function prepareSlides(deck, inputDir) {
  const src = (path) => {
    if (typeof path !== "string" || !path.trim() || /^(?:https?:|data:|file:|\/\/|\\\\)/i.test(path)) {
      throw new TypeError("Use caminhos de arquivos locais para imagens e fontes.");
    }
    const file = resolve(inputDir, path);
    if (!existsSync(file) || !statSync(file).isFile()) {
      throw new Error(`Arquivo de imagem ou fonte não encontrado: ${path}`);
    }
    return pathToFileURL(file).href;
  };
  const localImage = (asset) => ({ ...asset, src: src(asset.src) });
  return {
    designStylesheetHref: deck.designStylesheet && src(deck.designStylesheet),
    fonts: (deck.fonts ?? []).map((font) => ({ ...font, src: src(font.src) })),
    slides: deck.slides.map((slide, index) => {
      const { archetype, layoutVariant, copy, theme, context, assets = {} } = slide;
      if (!archetype || !layoutVariant || !copy || !theme?.brandName || !theme.colors || !theme.typography || typeof context !== "string") {
        throw new TypeError(`Slide ${index + 1}: informe arquétipo, variante, copy, tema de marca e contexto.`);
      }
      return {
        ...slide,
        assets: Object.fromEntries(Object.entries(assets).filter(([, value]) => value != null).map(([key, value]) =>
          [key, Array.isArray(value) ? value.map(localImage) : localImage(value)]
        )),
      };
    }),
  };
}

async function renderDeck(deck, inputDir, out, browser, snapshot) {
  if (!existsSync(compositor)) throw new Error("Compile packages/templates com pnpm --dir packages/templates build.");
  if (typeof deck.title !== "string" || !deck.title.trim() || !Array.isArray(deck.slides) || !deck.slides.length) {
    throw new TypeError("O JSON deve ter title e ao menos um slide em slides.");
  }
  const { renderSlides } = await import(compositor.href);
  const prepared = prepareSlides(deck, inputDir);
  const output = resolve(out);
  if (existsSync(output)) throw new Error("A pasta de saída já existe. Escolha um novo destino.");
  mkdirSync(dirname(output), { recursive: true });
  const parent = realpathSync(dirname(output));
  const stage = mkdtempSync(join(parent, ".engine-render-"));

  try {
    const html = renderSlides({ title: deck.title, stylesheetHref: new URL("slides.css", templates).href, ...prepared });
    const htmlFile = join(stage, "slides.html");
    const browserPdf = join(stage, "html.pdf");
    const deliverable = join(stage, "deliverable");
    writeFileSync(htmlFile, html, "utf8");
    run(browserPath(browser ?? process.env.ENGINE_CHROME), [
      "--headless", "--disable-gpu", "--disable-extensions", "--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND", "--no-pdf-header-footer", "--virtual-time-budget=2500",
      `--user-data-dir=${join(stage, "browser-profile")}`, `--print-to-pdf=${browserPdf}`, pathToFileURL(htmlFile).href,
    ], "Render HTML", 120_000);
    const rasterArgs = [rasterizer, browserPdf, deliverable, String(deck.slides.length)];
    if (snapshot) {
      const check = join(stage, "qa-input.json");
      writeFileSync(check, JSON.stringify({ copy: deck.slides.map((slide) => slide.copy), notes: closerNotes(snapshot), preview: snapshot.draft === true,
        ...(snapshot.closerScript ? { script: closerSections(snapshot.closerScript), title: deck.title, context: snapshot.closerScript.contexto } : {}) }), "utf8");
      rasterArgs.push(check);
    }
    const rasterTimeout = Math.max(180_000, deck.slides.length * 8_000);
    run(process.env.ENGINE_PYTHON ?? "python", rasterArgs, "Exportação do PDF", rasterTimeout);
    if (existsSync(output)) throw new Error("A pasta de saída foi criada por outro processo.");
    if (snapshot) exportNotes(snapshot, deliverable);
    renameSync(deliverable, output);
    console.log(join(output, "apresentacao.pdf"));
  } finally {
    const actualStage = realpathSync(stage);
    if (actualStage === stage && dirname(actualStage) === parent) {
      rmSync(actualStage, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
    }
  }
}

async function main() {
  const [action, ...args] = process.argv.slice(2);
  if (!action || action === "--help" || action === "-h") {
    console.log(usage);
    return;
  }
  const options = {
    propose: { case: { type: "string" }, run: { type: "string" }, semantic: { type: "boolean" }, product: { type: "string" } },
    prepare: { case: { type: "string" }, run: { type: "string" }, draft: { type: "boolean" } },
    approve: { run: { type: "string" }, digest: { type: "string" }, by: { type: "string" } },
    build: { run: { type: "string" }, out: { type: "string" }, browser: { type: "string" } },
    preview: { run: { type: "string" }, out: { type: "string" }, browser: { type: "string" } },
    deliver: { run: { type: "string" }, out: { type: "string" }, browser: { type: "string" } },
    closer: { deck: { type: "string" }, script: { type: "string" }, out: { type: "string" } },
    render: { slides: { type: "string" }, out: { type: "string" }, browser: { type: "string" } },
    eval: { corpus: { type: "string" }, out: { type: "string" } },
  };
  if (!options[action] || !Object.hasOwn(options, action)) throw new Error(usage);
  const { values } = parseArgs({ args, options: options[action] });

  if (action === "propose" && values.case && values.run) {
    if (values.product && !values.semantic) throw new Error("Use --product com --semantic.");
    const missing = values.semantic
      ? await proposeSemanticCase(values.case, values.run, values.product)
      : proposeCase(values.case, values.run);
    console.log(`Proposta gerada com ${missing.length} pendência(s). Confira proposta.md e caso.json.`);
    return;
  }
  if (action === "prepare" && values.case && values.run) {
    const result = prepareCase(values.case, values.run, { draft: values.draft });
    console.log(result.missing.length
      ? `Briefing com ${result.missing.length} pendência(s). Consulte revisao.md.`
      : `Roteiro pronto para revisão. Digest: ${result.digest}`);
    return;
  }
  if (action === "approve" && values.run && values.digest && values.by) {
    approveRun(values.run, values.digest, values.by);
    console.log("Revisão aprovada.");
    return;
  }
  if (action === "build" && values.run && values.out) {
    const snapshot = approvedRun(values.run);
    await renderDeck(snapshot.deck, resolve(values.run), values.out, values.browser, snapshot);
    return;
  }
  if (action === "preview" && values.run && values.out) {
    const snapshot = { ...reviewedRun(values.run), draft: true };
    await renderDeck(snapshot.deck, resolve(values.run), values.out, values.browser, snapshot);
    return;
  }
  if (action === "deliver" && values.run && values.out) {
    const snapshot = deliveryRun(values.run);
    await renderDeck(snapshot.deck, resolve(values.run), values.out, values.browser, snapshot);
    return;
  }
  if (action === "closer" && values.deck && values.script && values.out) {
    const deckPath = resolve(values.deck);
    const deck = readJson(deckPath);
    const closerScript = readJson(resolve(values.script));
    validateCloserScript(closerScript, deck.slides);
    if (deck.plan?.length !== deck.slides.length) throw new Error("O deck exportado precisa conter o mapa dos slides.");
    const slides = join(dirname(deckPath), "apresentacao-leve.pdf");
    if (!existsSync(slides)) throw new Error("O PDF leve do deck deve estar ao lado do deck.json.");
    const output = resolve(values.out);
    mkdirSync(output);
    const input = join(output, "roteiro-para-pdf.json");
    try {
      const snapshot = { deck, plan: deck.plan, closerScript, draft: deck.draft };
      writeFileSync(input, JSON.stringify({
        notes: closerNotes(snapshot), script: closerSections(closerScript), title: deck.title,
        context: closerScript.contexto, preview: deck.draft === true,
      }));
      run(process.env.ENGINE_PYTHON ?? "python", [rasterizer, "--closer-only", slides, output, input], "Exportação do roteiro", 120_000);
      writeFileSync(join(output, "roteiro-do-closer.md"), closerMarkdown(snapshot), { flag: "wx" });
    } finally {
      if (existsSync(input)) rmSync(input);
    }
    console.log(join(output, "roteiro-do-closer.pdf"));
    return;
  }
  if (action === "render" && values.slides && values.out) {
    const source = resolve(values.slides);
    await renderDeck(readJson(source), dirname(source), values.out, values.browser);
    return;
  }
  if (action === "eval" && values.corpus && values.out) {
    const result = evaluate(values.corpus, values.out);
    console.log(result.decisaoFase6 ? "Fase 6 autorizada pelo responsável. Consulte calibracao.md." :
      result.fase6Liberada ? "Critérios de calibração atingidos." : "Calibração com pendências. Consulte calibracao.md.");
    return;
  }
  throw new Error(usage);
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
