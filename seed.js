// seed.js - Firestore Emulator'a test verisi basar
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";

const admin = require("firebase-admin");

// Emulator'a yazmak için herhangi bir service account gerekmez.
admin.initializeApp({ projectId: "proje1-bb1d2" });


const db = admin.firestore();

async function main() {
  // users
  await db.collection("users").doc("userA").set({
    nickname: "Ali",
    coins: 100,
    xp: 0,
    fame: 0,
  });

  await db.collection("users").doc("userB").set({
    nickname: "Veli",
    coins: 0,
    xp: 0,
    fame: 0,
  });

  // gifts
  await db.collection("gifts").doc("heart").set({
    name: "Kalp",
    cost: 50,
    fameValue: 2,
  });

  console.log("✅ Seed tamam: users/userA, users/userB, gifts/heart");
}

main().catch((e) => {
  console.error("❌ Seed hata:", e);
  process.exit(1);
});
