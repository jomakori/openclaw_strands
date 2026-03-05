import { apiGet, apiPost, apiPatch, apiDelete } from "./client";
import type {
  Strand,
  CreateStrandInput,
  CreateStrandOutput,
  SearchStrandsInput,
  SearchStrandsOutput,
} from "../types";

// Create a new strand
export async function createStrand(
  input: CreateStrandInput,
): Promise<CreateStrandOutput> {
  return apiPost<CreateStrandOutput>("/strands", input);
}

// Search strands
export async function searchStrands(
  params: SearchStrandsInput,
): Promise<SearchStrandsOutput> {
  const { query = "", tags = [], limit = 20, cursor } = params;
  return apiGet<SearchStrandsOutput>("/strands/search", {
    query,
    tags: tags.join(","),
    limit: limit.toString(),
    ...(cursor ? { cursor } : {}),
  });
}

// Get a single strand by ID
export async function getStrand(strandId: string): Promise<Strand> {
  return apiGet<Strand>(`/strands/${strandId}`);
}

// Update a strand (partial update)
export async function updateStrand(
  strandId: string,
  data: Partial<Strand>,
): Promise<Strand> {
  return apiPatch<Strand>(`/strands/${strandId}`, data);
}

// Delete a strand
export async function deleteStrand(
  strandId: string,
): Promise<{ deleted: boolean }> {
  return apiDelete<{ deleted: boolean }>(`/strands/${strandId}`);
}

// Get strands by tag
export async function getStrandsByTag(
  tag: string,
  limit = 20,
  cursor?: string,
): Promise<SearchStrandsOutput> {
  return apiGet<SearchStrandsOutput>(`/tags/${tag}/strands`, {
    limit: limit.toString(),
    ...(cursor ? { cursor } : {}),
  });
}
