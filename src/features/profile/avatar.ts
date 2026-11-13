import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '../../lib/supabase';
import { useData } from '../../stores/data';

/** Pick a photo, shrink it to 256px JPEG (keeps us far below the free storage quota), upload. */
export async function pickAndUploadAvatar(): Promise<boolean> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (res.canceled || !res.assets[0]) return false;

  const ctx = ImageManipulator.manipulate(res.assets[0].uri).resize({ width: 256, height: 256 });
  const img = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });

  const userId = useData.getState().userId;
  if (!userId) throw new Error('Not signed in');
  const path = `${userId}/avatar-${Date.now()}.jpg`;
  const body = await (await fetch(img.uri)).arrayBuffer();

  const { error } = await supabase.storage.from('avatars').upload(path, body, { contentType: 'image/jpeg', upsert: true });
  if (error) throw error;

  // remove older avatars so only one file per user is stored
  const { data: files } = await supabase.storage.from('avatars').list(userId);
  const old = (files ?? []).map((f) => `${userId}/${f.name}`).filter((p) => p !== path);
  if (old.length) await supabase.storage.from('avatars').remove(old);

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  useData.getState().updateProfile({ avatar_url: data.publicUrl });
  return true;
}

/** Delete the user's avatar files and fall back to the raccoon logo. */
export async function removeAvatar(): Promise<void> {
  const userId = useData.getState().userId;
  if (!userId) throw new Error('Not signed in');
  const { data: files, error } = await supabase.storage.from('avatars').list(userId);
  if (error) throw error;
  if (files?.length) {
    const { error: rmErr } = await supabase.storage.from('avatars').remove(files.map((f) => `${userId}/${f.name}`));
    if (rmErr) throw rmErr;
  }
  useData.getState().updateProfile({ avatar_url: null });
}
