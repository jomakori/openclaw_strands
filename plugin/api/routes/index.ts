/**
 * API Routes Index
 * 
 * Exports all API route handlers.
 */

import strandsRouter from './strands';
import tagsRouter from './tags';
import importRouter from './import';

export {
  strandsRouter,
  tagsRouter,
  importRouter,
};

export default {
  strands: strandsRouter,
  tags: tagsRouter,
  import: importRouter,
};