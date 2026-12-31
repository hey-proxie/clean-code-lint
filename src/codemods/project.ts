/** A project's TypeScript files, held in memory, so that a codemod can change many of them and TypeScript sees each change at once. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import ts from "typescript";

import type { ParsedFile } from "./index.types.ts";

const SOURCE_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts"];
const NOT_SOURCE = ["**/node_modules", "**/dist", "**/coverage"];

/** The TypeScript files of a project. A change stays in memory until `save`. */
export class Project {
  readonly root: string;
  readonly service: ts.LanguageService;
  readonly #names: Set<string>;
  readonly #texts = new Map<string, string>();
  readonly #versions = new Map<string, number>();

  /**
   * Reads the project's settings, and finds every TypeScript file beside or below them.
   * @param configPath the path of its `tsconfig.json`
   */
  constructor(configPath: string) {
    const config = path.resolve(configPath);
    const { fileNames, options } = readConfig(config);
    this.root = path.dirname(config);
    this.#names = new Set([...fileNames, ...ts.sys.readDirectory(this.root, SOURCE_EXTENSIONS, NOT_SOURCE)]);
    this.service = ts.createLanguageService(this.#host(options));
  }

  /**
   * What TypeScript asks of the program it runs in.
   * @param options the project's compiler options
   */
  #host(options: ts.CompilerOptions): ts.LanguageServiceHost {
    return {
      ...DISK,
      ...this.#scripts(),
      directoryExists: (directory) => this.#hasDirectory(directory),
      fileExists: (file) => this.#texts.has(file) || ts.sys.fileExists(file),
      getCompilationSettings: () => options,
      getCurrentDirectory: () => this.root,
      readFile: (file) => this.text(file),
    };
  }

  /** The files TypeScript has to read, each with a version that goes up when it changes. */
  #scripts(): Pick<ts.LanguageServiceHost, "getScriptFileNames" | "getScriptSnapshot" | "getScriptVersion"> {
    return {
      getScriptFileNames: () => this.files(),
      getScriptVersion: (file) => String(this.#versions.get(file) ?? 0),
      getScriptSnapshot: (file) => snapshotOf(this.text(file)),
    };
  }

  /**
   * Whether `directory` is there, or will be for a file that is not saved yet.
   * @param directory its path
   */
  #hasDirectory(directory: string): boolean {
    return ts.sys.directoryExists(directory) || this.#texts.keys().some((file) => file.startsWith(`${directory}/`));
  }

  files(): string[] {
    return this.#names.values().toArray();
  }

  /**
   * `file` as TypeScript reads it now.
   * @param file its path
   */
  parsed(file: string): ParsedFile {
    const program = this.service.getProgram();
    const source = program?.getSourceFile(file);
    if (!program || !source) throw new Error(`${file} is not in the project.`);
    return { file, source, checker: program.getTypeChecker() };
  }

  /**
   * Puts a file back to `text`, or takes it out of the project when it was not there.
   * @param file its path
   * @param text what it held before
   */
  restore(file: string, text: string | undefined): void {
    if (text !== undefined) return this.write(file, text);
    this.#names.delete(file);
    this.#texts.delete(file);
    this.#countChange(file);
  }

  write(file: string, text: string): void {
    this.#names.add(file);
    this.#texts.set(file, text);
    this.#countChange(file);
  }

  #countChange(file: string): void {
    this.#versions.set(file, (this.#versions.get(file) ?? 0) + 1);
  }

  /** Writes each changed file to the disk. */
  save(): void {
    for (const file of this.changed()) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, this.#texts.get(file) ?? "");
    }
  }

  /** The files whose text is not what is on the disk. */
  changed(): string[] {
    return [...this.#texts].filter(([file, text]) => ts.sys.readFile(file) !== text).map(([file]) => file);
  }

  /**
   * The text of a file, with the changes made to it.
   * @param file its path
   */
  text(file: string): string | undefined {
    return this.#texts.get(file) ?? ts.sys.readFile(file);
  }
}

/** The questions the disk alone can answer. */
const DISK: Pick<ts.LanguageServiceHost, "getDefaultLibFileName" | "getDirectories" | "readDirectory" | "realpath" | "useCaseSensitiveFileNames"> = {
  getDefaultLibFileName: (options) => ts.getDefaultLibFilePath(options),
  getDirectories: (directory) => ts.sys.getDirectories(directory),
  readDirectory: (...search) => ts.sys.readDirectory(...search),
  realpath: (file) => ts.sys.realpath?.(file) ?? file,
  useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
};

function readConfig(configPath: string): ts.ParsedCommandLine {
  const parsed = ts.getParsedCommandLineOfConfigFile(configPath, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: refuse });
  if (!parsed) throw new Error(`${configPath} could not be read.`);
  return parsed;
}

function refuse(diagnostic: ts.Diagnostic): never {
  throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
}

function snapshotOf(text: string | undefined): ts.IScriptSnapshot | undefined {
  return text === undefined ? undefined : ts.ScriptSnapshot.fromString(text);
}
