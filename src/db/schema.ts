import { pgTable, serial, text, integer } from 'drizzle-orm/pg-core';

export const advocates = pgTable('advocates', {
  id: serial('id').primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  city: text('city').notNull(),
  degree: text('degree').notNull(),
  specialties: text('specialties').array().notNull(),
  yearsOfExperience: integer('years_of_experience').notNull(),
  phoneNumber: text('phone_number').notNull(),
});

export type Advocate = typeof advocates.$inferSelect;
