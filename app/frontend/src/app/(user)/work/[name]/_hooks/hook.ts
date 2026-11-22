import { axiosInstance } from '@/lib/axios';
import { WorkListSchema, WorkSchema, type WorkType } from '../work.dto';

function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function slugify(name: string): string {
  return name.toLowerCase().split(' ').join('-');
}

export async function fetchWorkByName(rawSlug: string): Promise<WorkType> {
  // Next can hand us the raw (percent-encoded) dynamic segment, e.g. `%3A`.
  // Decode once so every candidate and the fallback compare against the data.
  const slug = decodeSlug(rawSlug);
  const decodedName = slug.replace(/-/g, ' ');
  const titleName = slugToTitle(slug);

  const candidates = [titleName, decodedName, slug];

  for (const name of candidates) {
    try {
      const res = await axiosInstance.get(`/work/name/${encodeURIComponent(name)}`);
      return WorkSchema.parse(res.data);
    } catch {
      // try next candidate
    }
  }

  // Fallback: fetch all and match by slug (case-insensitive)
  // Useful when backend findByName is case-sensitive.
  const res = await axiosInstance.get('/work');
  const works = WorkListSchema.parse(res.data);
  const matched = works.find((w) => slugify(w.name) === slug.toLowerCase());
  if (matched) return matched;

  throw new Error(`Work not found: ${slug}`);
}
