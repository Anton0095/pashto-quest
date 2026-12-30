declare module "legacy" {
  export const LIBRARY_DATA: any,
    NARRATIVE_DATA: any,
    LibraryEngine: any,
    QuestionEngine: any;
  export function createQuestions(args: any): any;
  export function createContent(a: any, b: any): any;
  export function createProgression(a: any, b: any): any;
  export function createLearning(args: any): any;
  export function createSaveValidator(args: any): (p: unknown) => boolean;
}
