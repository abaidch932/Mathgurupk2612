import { requireSupabase } from '../lib/supabase';
import {
  Chapter,
  CommentStatus,
  Exercise,
  isSafeExternalUrl,
  LIMITS,
  MathClass,
  SLUG_REGEX,
  slugify,
  StudentComment,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

function clampText(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function toSortOrder(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100000, Math.round(value))) : 0;
}

// ---------- CLASSES ----------
export async function listClasses(options?: { includeUnpublished?: boolean }): Promise<MathClass[]> {
  const supabase = requireSupabase();
  let q = supabase.from('classes').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as MathClass[];
}

export async function getClassBySlug(slug: string): Promise<MathClass | null> {
  const supabase = requireSupabase();
  const clean = slugify(slug);
  const { data, error } = await supabase
    .from('classes')
    .select('*')
    .eq('slug', clean)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as MathClass | null) || null;
}

export async function createClass(input: {
  name: string;
  slug?: string;
  sort_order: number;
  is_published: boolean;
}): Promise<MathClass> {
  const name = clampText(input.name, LIMITS.CLASS_NAME_MAX);
  const slug = slugify(input.slug || input.name);
  if (!name || !SLUG_REGEX.test(slug)) {
    throw new Error('Please provide a valid class name and URL slug.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('classes')
    .insert({
      name,
      slug,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as MathClass;
}

export async function updateClass(
  id: string,
  input: { name: string; slug: string; sort_order: number; is_published: boolean }
): Promise<void> {
  const name = clampText(input.name, LIMITS.CLASS_NAME_MAX);
  const slug = slugify(input.slug || input.name);
  if (!name || !SLUG_REGEX.test(slug)) {
    throw new Error('Please provide a valid class name and URL slug.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('classes')
    .update({
      name,
      slug,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteClass(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('classes').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------- CHAPTERS ----------
export async function listChaptersByClass(
  classId: string,
  options?: { includeUnpublished?: boolean }
): Promise<Chapter[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('chapters')
    .select('*')
    .eq('class_id', classId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as Chapter[];
}

export async function listAllChapters(options?: { includeUnpublished?: boolean }): Promise<Chapter[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('chapters')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as Chapter[];
}

export async function getChapterById(chapterId: string): Promise<Chapter | null> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', chapterId)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Chapter | null) || null;
}

export async function createChapter(input: {
  class_id: string;
  chapter_number: string;
  chapter_name: string;
  sort_order: number;
  is_published: boolean;
}): Promise<Chapter> {
  const chapter_number = clampText(input.chapter_number, LIMITS.CHAPTER_NUMBER_MAX);
  const chapter_name = clampText(input.chapter_name, LIMITS.CHAPTER_NAME_MAX);
  if (!input.class_id || !chapter_number || !chapter_name) {
    throw new Error('Class, chapter number, and chapter name are required.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('chapters')
    .insert({
      class_id: input.class_id,
      chapter_number,
      chapter_name,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Chapter;
}

export async function updateChapter(
  id: string,
  input: { chapter_number: string; chapter_name: string; sort_order: number; is_published: boolean }
): Promise<void> {
  const chapter_number = clampText(input.chapter_number, LIMITS.CHAPTER_NUMBER_MAX);
  const chapter_name = clampText(input.chapter_name, LIMITS.CHAPTER_NAME_MAX);
  if (!chapter_number || !chapter_name) {
    throw new Error('Chapter number and chapter name are required.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('chapters')
    .update({
      chapter_number,
      chapter_name,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteChapter(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('chapters').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------- EXERCISES ----------
export async function listExercisesByChapter(
  chapterId: string,
  options?: { includeUnpublished?: boolean }
): Promise<Exercise[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .eq('chapter_id', chapterId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as Exercise[];
}

export async function listExercisesByChapterIds(
  chapterIds: string[],
  options?: { includeUnpublished?: boolean }
): Promise<Exercise[]> {
  if (chapterIds.length === 0) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .in('chapter_id', chapterIds)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as Exercise[];
}

export async function listAllExercises(options?: { includeUnpublished?: boolean }): Promise<Exercise[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('exercises')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as Exercise[];
}

export async function getExerciseById(exerciseId: string): Promise<Exercise | null> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('id', exerciseId)
    .eq('is_published', true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Exercise | null) || null;
}

export async function createExercise(input: {
  chapter_id: string;
  exercise_number: string;
  exercise_name?: string | null;
  sort_order: number;
  is_published: boolean;
}): Promise<Exercise> {
  const exercise_number = clampText(input.exercise_number, LIMITS.EXERCISE_NUMBER_MAX);
  const exercise_name = input.exercise_name ? clampText(input.exercise_name, LIMITS.EXERCISE_NAME_MAX) : null;
  if (!input.chapter_id || !exercise_number) {
    throw new Error('Chapter and exercise number are required.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('exercises')
    .insert({
      chapter_id: input.chapter_id,
      exercise_number,
      exercise_name: exercise_name || null,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Exercise;
}

export async function updateExercise(
  id: string,
  input: {
    exercise_number: string;
    exercise_name?: string | null;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const exercise_number = clampText(input.exercise_number, LIMITS.EXERCISE_NUMBER_MAX);
  const exercise_name = input.exercise_name ? clampText(input.exercise_name, LIMITS.EXERCISE_NAME_MAX) : null;
  if (!exercise_number) {
    throw new Error('Exercise number is required.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('exercises')
    .update({
      exercise_number,
      exercise_name: exercise_name || null,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteExercise(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('exercises').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------- STUDY MATERIALS (PDF & YOUTUBE) ----------
export async function listMaterialsByExercise(
  exerciseId: string,
  options?: { includeUnpublished?: boolean }
): Promise<StudyMaterial[]> {
  const supabase = requireSupabase();
  let q = supabase
    .from('study_materials')
    .select('*')
    .eq('exercise_id', exerciseId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as StudyMaterial[];
}

export async function listMaterialsByExerciseIds(
  exerciseIds: string[],
  options?: { includeUnpublished?: boolean }
): Promise<StudyMaterial[]> {
  if (exerciseIds.length === 0) return [];
  const supabase = requireSupabase();
  let q = supabase
    .from('study_materials')
    .select('*')
    .in('exercise_id', exerciseIds)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (!options?.includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data || []) as StudyMaterial[];
}

export async function createStudyMaterial(input: {
  exercise_id: string;
  material_type: StudyMaterialType;
  title: string;
  url: string;
  sort_order: number;
  is_published: boolean;
}): Promise<StudyMaterial> {
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!input.exercise_id || !title) {
    throw new Error('Exercise and material title are required.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('study_materials')
    .insert({
      exercise_id: input.exercise_id,
      material_type: input.material_type,
      title,
      url,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as StudyMaterial;
}

export async function updateStudyMaterial(
  id: string,
  input: {
    material_type: StudyMaterialType;
    title: string;
    url: string;
    sort_order: number;
    is_published: boolean;
  }
): Promise<void> {
  const title = clampText(input.title, LIMITS.MATERIAL_TITLE_MAX);
  const url = clampText(input.url, LIMITS.MATERIAL_URL_MAX);
  if (!title) {
    throw new Error('Material title is required.');
  }
  if (!isSafeExternalUrl(url)) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }
  const supabase = requireSupabase();
  const { error } = await supabase
    .from('study_materials')
    .update({
      material_type: input.material_type,
      title,
      url,
      sort_order: toSortOrder(input.sort_order),
      is_published: Boolean(input.is_published),
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteStudyMaterial(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('study_materials').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------- COMMENTS ----------
export async function listApprovedComments(): Promise<StudentComment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data || []) as StudentComment[];
}

export async function submitStudentComment(input: {
  student_name: string;
  comment: string;
}): Promise<void> {
  const student_name = clampText(input.student_name, LIMITS.COMMENT_NAME_MAX);
  const comment = clampText(input.comment, LIMITS.COMMENT_BODY_MAX);

  if (student_name.length < LIMITS.COMMENT_NAME_MIN) {
    throw new Error('Please enter your name (at least 2 characters).');
  }
  if (comment.length < LIMITS.COMMENT_BODY_MIN) {
    throw new Error('Please write a comment (at least 2 characters).');
  }
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').insert({
    student_name,
    comment,
    status: 'pending',
  });
  if (error) throw new Error(error.message);
}

export async function listAllComments(): Promise<StudentComment[]> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return (data || []) as StudentComment[];
}

export async function updateCommentStatus(id: string, status: CommentStatus): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').update({ status }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteComment(id: string): Promise<void> {
  const supabase = requireSupabase();
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---------- ADMIN AUTHORIZATION CHECK ----------
export async function checkIsAuthorizedAdmin(userId: string): Promise<boolean> {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return false;
  return Boolean(data?.user_id);
}
