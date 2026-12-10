// npm run seed   -> wipes the DB and creates demo data (development only)
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Wallet = require("../models/Wallet");
const ProviderProfile = require("../models/ProviderProfile");
const Service = require("../models/Service");

const PASSWORD = "Password123!"; // synthetic demo password for seeded accounts only

(async () => {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to seed in production");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);

  // native deleteMany on purpose: it skips the mongoose "append-only" hooks of StatusHistory
  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const { name } of collections) await mongoose.connection.db.collection(name).deleteMany({});

  const admin = await User.create({ name: "Sahulat Admin", email: "admin@sahulat.test", password: PASSWORD, role: "admin" });
  const c1 = await User.create({ name: "Ayesha Khan", email: "customer1@sahulat.test", password: PASSWORD, role: "customer", walletBalance: 10000 });
  const c2 = await User.create({ name: "Bilal Ahmed", email: "customer2@sahulat.test", password: PASSWORD, role: "customer", walletBalance: 2000 });
  await Wallet.create([
    { user: c1._id, balance: 10000 },
    { user: c2._id, balance: 2000 },
  ]);
  const p1 = await User.create({ name: "Usman Electrician", email: "provider1@sahulat.test", password: PASSWORD, role: "provider" });
  const p2 = await User.create({ name: "Dr. Sana Malik", email: "provider2@sahulat.test", password: PASSWORD, role: "provider" });
  const p3 = await User.create({ name: "Kamran (pending)", email: "provider3@sahulat.test", password: PASSWORD, role: "provider" });

  const doc = { label: "seed-placeholder", publicId: "seed/placeholder", format: "pdf" }; // not a real file
  await ProviderProfile.create([
    { user: p1._id, categories: ["home"], areas: ["gulshan", "dha"], bio: "Electrician and AC technician", experienceYears: 6, status: "verified", verifiedAt: new Date(), reviewedBy: admin._id, documents: [doc] },
    { user: p2._id, categories: ["health"], areas: ["gulshan", "clifton"], bio: "General physician, home visits", experienceYears: 9, status: "verified", verifiedAt: new Date(), reviewedBy: admin._id, documents: [doc] },
    { user: p3._id, categories: ["home", "tutoring"], areas: ["dha"], bio: "Plumber and maths tutor", experienceYears: 3, status: "pending" },
  ]);

  await Service.create([
    { name: "AC repair", category: "home", description: "Diagnosis and repair", basePrice: 2500 },
    { name: "Plumbing", category: "home", description: "Leaks, taps, pipes", basePrice: 1500 },
    { name: "Electrician visit", category: "home", description: "Wiring and fittings", basePrice: 1200 },
    { name: "Home cleaning", category: "home", description: "Full home cleaning", basePrice: 3000 },
    { name: "Doctor home visit", category: "health", description: "General physician at home", basePrice: 3500 },
    { name: "Lab sample collection", category: "health", description: "Blood sample pickup", basePrice: 1200 },
    { name: "Utility bill payment help", category: "bills", description: "We pay and confirm your bill", basePrice: 300 },
    { name: "Maths tutoring (1 hour)", category: "tutoring", description: "Matric / O-level", basePrice: 2000 },
  ]);

  console.log("Seeded. All accounts use password:", PASSWORD);
  console.log("admin@sahulat.test | customer1@sahulat.test (PKR 10000) | customer2@sahulat.test (PKR 2000)");
  console.log("provider1@sahulat.test (verified, home) | provider2@sahulat.test (verified, health) | provider3@sahulat.test (pending)");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
