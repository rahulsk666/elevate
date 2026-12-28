export type CompileResult = {
  pdf: Blob | null;
  errors: CompileError[];
  exitCode: number;
  log: string;
};

export type CompileError = {
  line?: number;
  message: string;
};
