// TODO: customerize this file to seed your database with categories

import { db } from '@/db';
import { categories } from '@/db/schema';

const categoriesName = [
  'All',
  'Music',
  'Education',
  'Comedy',
  'Sports',
  'Gaming',
  'News',
  'Entertainment',
  'Science & Technology',
  'Travel',
  'Lifestyle',
  'Health & Fitness',
  'Food & Cooking',
  'Art & Design',
  'DIY & Crafts',
  'Fashion & Beauty',
  'Automotive',
];

async function main() {
  try {
    console.log('Seeding categories...');
    const values = categoriesName.map((name) => ({
      name,
      description: `Videos related to ${name}`,
    }));
    await db
      .insert(categories)
      .values(values)
      .onConflictDoNothing()
      .returning();
    console.log('Seeded categories');
    return;
  } catch (error) {
    console.log('Seed categories error', error);
  }
}
main();
