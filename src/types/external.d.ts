/**
 * Type declarations for external modules without types
 */

declare module "jstat" {
  export const jStat: {
    studentt: {
      cdf(x: number, df: number): number;
      inv(p: number, df: number): number;
    };
    centralF: {
      cdf(x: number, df1: number, df2: number): number;
    };
    chisquare: {
      cdf(x: number, df: number): number;
    };
  };
}

declare module "arima" {
  interface ARIMAOptions {
    p?: number;
    d?: number;
    q?: number;
    P?: number;
    D?: number;
    Q?: number;
    s?: number;
    verbose?: boolean;
  }

  class ARIMA {
    constructor(options?: ARIMAOptions);
    train(data: number[]): void;
    predict(steps: number): [number[], number[]];
  }

  export default ARIMA;
}
