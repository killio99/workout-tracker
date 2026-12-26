import { supabase } from '../lib/supabase';
// supabase knows the user it's coming from because
// each request sends the session token,
// and the RLS policies only allow rows where user_id = auth.uid()

// fills empty fields with defaults
// user id omitted obviously
function mapCategoryRow(row){
    return {
        category_id: row.category_id,
        name: row.name ?? '',
        color: row.color ?? '#6b7280',
    };
}
export async function loadCategoriesForCurrentUser() { 
    const {data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true }); //alphebetical A-z
    
    if (error) {
        throw new Error(`Could not load user categories: ${error.message}`);
    }

    //data is an array of row objects, map runs this function on each array
    return data.map(mapCategoryRow);
}
// 23505 = unique violation (categories_user_name_uniq)
function categoryError(action, error) {
    if (error.code === '23505') {
        return new Error('A category with that name already exists.');
    }
    return new Error(`Could not ${action} category: ${error.message}`);
}

export async function addCategoryForCurrentUser(name, color) {
    const { data, error } = await supabase
        .from('categories')
        .insert({ name: name.trim(), color })
        .select()
        .single();

    if (error) {
        throw categoryError('add', error);
    }
    return mapCategoryRow(data);
}

// updates: { name?, color? }
export async function updateCategoryForCurrentUser(categoryId, updates) {
    const row = { ...updates };
    if (row.name !== undefined) row.name = row.name.trim();

    const { data, error } = await supabase
        .from('categories')
        .update(row)
        .eq('category_id', categoryId)
        .select()
        .single();

    if (error) {
        throw categoryError('update', error);
    }
    return mapCategoryRow(data);
}

// Join-table rows go too (on delete cascade)
export async function deleteCategoryForCurrentUser(categoryId) {
    const { error } = await supabase
        .from('categories')
        .delete()
        .eq('category_id', categoryId);

    if (error) {
        throw categoryError('delete', error);
    }
}