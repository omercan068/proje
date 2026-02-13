const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

function requireAuth(context) {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Giriş gerekli.");
  }
  return context.auth.uid;
}

exports.createUserIfMissing = functions.https.onCall(async (data, context) => {
  const uid = requireAuth(context);
  const userRef = db.collection("users").doc(uid);
  const snap = await userRef.get();

  if (!snap.exists) {
    const nickname = (data?.nickname ? String(data.nickname) : "Oyuncu").slice(0, 20);
    const avatar = data?.avatar ? String(data.avatar) : "avatar_1";

    await userRef.set({
      nickname,
      avatar,
      level: 1,
      xp: 0,
      fame: 0,
      coins: 0,
      premium: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastOnline: admin.firestore.FieldValue.serverTimestamp(),
      isBanned: false,
    });
  } else {
    await userRef.update({ lastOnline: admin.firestore.FieldValue.serverTimestamp() });
  }

  return { success: true };
});
exports.sendGift = functions.https.onCall(async (data, context) => {
return { success: true };
});

  try {
    const data = req.body || {};
  const senderId = requireAuth(context);

  const receiverId = data?.receiverId ? String(data.receiverId) : "";
  const giftId = data?.giftId ? String(data.giftId) : "";
  const roomId = data?.roomId ? String(data.roomId) : null;

  if (!receiverId || !giftId) {
    throw new functions.https.HttpsError("invalid-argument", "receiverId ve giftId zorunlu.");
  }
  if (receiverId === senderId) {
    throw new functions.https.HttpsError("failed-precondition", "Kendine hediye atamazsın.");
  }

  const giftRef = db.collection("gifts").doc(giftId);
  const senderRef = db.collection("users").doc(senderId);
  const receiverRef = db.collection("users").doc(receiverId);
  const coinLogRef = db.collection("coinLogs").doc();

  await db.runTransaction(async (t) => {
    const [giftDoc, senderDoc, receiverDoc] = await Promise.all([
      t.get(giftRef),
      t.get(senderRef),
      t.get(receiverRef),
    ]);

    if (!giftDoc.exists) throw new functions.https.HttpsError("not-found", "Hediye bulunamadı.");
    if (!senderDoc.exists || !receiverDoc.exists)
      throw new functions.https.HttpsError("not-found", "Kullanıcı bulunamadı.");

    const gift = giftDoc.data();
    const cost = Number(gift.cost || 0);
    const fameValue = Number(gift.fameValue || 0);

    if (cost <= 0) throw new functions.https.HttpsError("failed-precondition", "Geçersiz hediye maliyeti.");

    const senderCoins = Number(senderDoc.data().coins || 0);
    if (senderCoins < cost) throw new functions.https.HttpsError("failed-precondition", "Yetersiz jeton.");
// sender online + güvenlik güncellemesi
t.update(senderRef, {
  lastOnline: admin.firestore.FieldValue.serverTimestamp(),
});

    t.update(senderRef, {
      coins: admin.firestore.FieldValue.increment(-cost),
      xp: admin.firestore.FieldValue.increment(Math.floor(cost / 10)),
      lastOnline: admin.firestore.FieldValue.serverTimestamp(),
    });

   

exports.claimRewardedAd = functions.https.onCall(async (data, context) => {
  const uid = requireAuth(context);

  const reward = Math.max(1, Math.min(10, Number(data?.reward ?? 5)));
  const DAILY_LIMIT = 5;

  const userRef = db.collection("users").doc(uid);
  const adsRef = db.collection("ads").doc(uid);
  const coinLogRef = db.collection("coinLogs").doc();

  const now = new Date();
  const dayKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(
    now.getUTCDate()
  ).padStart(2, "0")}`;

  await db.runTransaction(async (t) => {
    const [userDoc, adsDoc] = await Promise.all([t.get(userRef), t.get(adsRef)]);
    if (!userDoc.exists) throw new functions.https.HttpsError("not-found", "Kullanıcı bulunamadı.");

    let watchedToday = 0;
    let storedDay = dayKey;

    if (adsDoc.exists) {
      const d = adsDoc.data();
      storedDay = String(d.dayKey || dayKey);
      watchedToday = Number(d.watchedToday || 0);
      if (storedDay !== dayKey) {
        storedDay = dayKey;
        watchedToday = 0;
      }
    }

    if (watchedToday >= DAILY_LIMIT) {
      throw new functions.https.HttpsError("resource-exhausted", "Günlük reklam limiti doldu.");
    }

    t.set(
      adsRef,
      {
        dayKey: storedDay,
        watchedToday: watchedToday + 1,
        lastWatch: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    t.update(userRef, {
      coins: admin.firestore.FieldValue.increment(reward),
      lastOnline: admin.firestore.FieldValue.serverTimestamp(),
    });

    t.set(coinLogRef, {
      userId: uid,
      amount: reward,
      type: "rewarded_ad",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  return { success: true, reward };
});
exports.sendGiftHttp = functions.https.onRequest(async (req, res) => {
  try {
    const senderId = String(req.body.senderId || "");
    const receiverId = String(req.body.receiverId || "");
    const giftId = String(req.body.giftId || "");

    if (!senderId || !receiverId || !giftId) {
      return res.status(400).json({ error: "senderId, receiverId, giftId zorunlu" });
    }

    const giftRef = db.collection("gifts").doc(giftId);
    const senderRef = db.collection("users").doc(senderId);
    const receiverRef = db.collection("users").doc(receiverId);
    const coinLogRef = db.collection("coinLogs").doc();

    await db.runTransaction(async (t) => {
      const [giftDoc, senderDoc, receiverDoc] = await Promise.all([
        t.get(giftRef),
        t.get(senderRef),
        t.get(receiverRef),
      ]);

      if (!giftDoc.exists) throw new Error("Hediye bulunamadı.");
      if (!senderDoc.exists || !receiverDoc.exists) throw new Error("Kullanıcı bulunamadı.");

      const gift = giftDoc.data();
      const cost = Number(gift.cost || 0);
      const fameValue = Number(gift.fameValue || 0);

      if (cost <= 0) throw new Error("Geçersiz hediye maliyeti.");

      const senderCoins = Number(senderDoc.data().coins || 0);
      if (senderCoins < cost) throw new Error("Yetersiz jeton.");

      t.update(senderRef, { coins: admin.firestore.FieldValue.increment(-cost) });
      t.update(receiverRef, { fame: admin.firestore.FieldValue.increment(fameValue) });

      t.set(coinLogRef, {
        userId: senderId,
        amount: -cost,
        type: "gift",
        receiverId,
        giftId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: String(e.message || e) });
  }
});
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err.message || err) });
  }
});
