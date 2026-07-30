import webpush from "web-push";
import { connectMongo } from "./mongo";
import { PushSubscription } from "./models";

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidConfigured = Boolean(vapidPublicKey && vapidPrivateKey);

if (vapidConfigured) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:support@ticketstream.local",
    vapidPublicKey!,
    vapidPrivateKey!
  );
} else {
  console.warn(
    "[push] VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY absents — notifications push désactivées (simulation log uniquement)."
  );
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

/** Send a push notification to every subscriber with the given role. */
export async function sendPushToRole(role: "agent" | "customer", payload: PushPayload) {
  if (!vapidConfigured) {
    console.log(`[push:simulated] (${role}) ${payload.title} — ${payload.body}`);
    return;
  }

  await connectMongo();
  const subs = await PushSubscription.find({ role }).lean();

  await Promise.all(
    subs.map(async (sub: any) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          },
          JSON.stringify(payload)
        );
      } catch (err: any) {
        // 410/404 means the subscription is gone — clean it up.
        if (err?.statusCode === 410 || err?.statusCode === 404) {
          await PushSubscription.deleteOne({ endpoint: sub.endpoint });
        } else {
          console.error("[push] send error:", err?.message ?? err);
        }
      }
    })
  );
}
