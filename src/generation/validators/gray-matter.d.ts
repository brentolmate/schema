/**
 * Type declarations for gray-matter
 *
 * gray-matter v4.0.3 doesn't include TypeScript types.
 * These declarations provide the minimal interface needed for validation.
 */

export interface GrayMatterFile<GetData extends Record<string, any> = Record<string, any>> {
  data: GetData;
  content: string;
  excerpt?: string;
  orig?: string;
  language?: string;
  matter?: string;
}

export interface Options {
  lang?: string;
  delimiters?: boolean | string | string[] | [string, string];
  excerpt?: boolean | ((file: GrayMatterFile, options: Options) => string);
  excerpt_separator?: string;
  engines?: {
    [key: string]: (str: string, options: any) => any;
  };
  parser?: (str: string, options: any) => any;
  [key: string]: any;
}

export default function matter(
  input: string,
  options?: Options
): GrayMatterFile;
