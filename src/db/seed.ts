import { config } from "dotenv";
config({ path: ".env.local" });
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { reset, seed } from "drizzle-seed";
import { advocates } from "./schema";

const DEGREES = ["BA", "BS", "MA", "MS", "PhD", "MD", "JD"];

// Each row gets one of these pre-built specialty combos
const SPECIALTY_COMBOS = [
  ["Anxiety", "Depression", "Stress Management"],
  ["ADHD", "Autism", "Behavioral Therapy"],
  ["PTSD", "Trauma", "Crisis Intervention"],
  ["Bipolar Disorder", "Mood Disorders", "Psychoeducation"],
  ["OCD", "Anxiety", "Cognitive Behavioral Therapy"],
  ["Eating Disorders", "Body Image", "Nutritional Counseling"],
  ["Addiction", "Substance Abuse", "Recovery Coaching"],
  ["Grief", "Loss", "Bereavement Support"],
  ["Relationship Issues", "Couples Therapy", "Family Systems"],
  ["Depression", "Mindfulness", "ACT"],
  ["Child Psychology", "Play Therapy", "Adolescent Therapy"],
  ["Career Counseling", "Life Transitions", "Executive Coaching"],
  ["LGBTQ+", "Identity", "Affirmative Therapy"],
  ["Anger Management", "Conflict Resolution", "DBT"],
  ["Sleep Disorders", "Anxiety", "Somatic Therapy"],
];

async function main() {
  const client = postgres(process.env.DATABASE_URL!);
  const db = drizzle(client);

  await reset(db, { advocates });
  console.log("Seeding 100 advocates…");

  await seed(db, { advocates }).refine((f) => ({
    advocates: {
      count: 100,
      columns: {
        firstName: f.firstName(),
        lastName: f.lastName(),
        city: f.city(),
        degree: f.valuesFromArray({ values: DEGREES }),
        specialties: f.valuesFromArray({ values: SPECIALTY_COMBOS as unknown as string[] }),
        yearsOfExperience: f.int({ minValue: 1, maxValue: 30 }),
        phoneNumber: f.phoneNumber({ template: "(###) ###-####" }),
      },
    },
  }));

  console.log("Done.");
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
