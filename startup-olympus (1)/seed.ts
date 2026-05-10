import { DB } from "./src/db.ts";
import bcrypt from "bcryptjs";

export async function seedDatabase(db: DB) {
  console.log("Checking database seed status...");

  const hashedPassword = bcrypt.hashSync("password123", 10);

  // 1. Seed Admin User
  const adminEmails = ["admin@startupolympus.com", "startupolympus.com@gmail.com"];
  
  for (const email of adminEmails) {
    const existingAdmin = await db.prepare("SELECT id FROM users WHERE email = ?").get(email);

    if (!existingAdmin) {
      console.log(`Seeding Admin User: ${email}...`);
      await db.prepare(`
        INSERT INTO users (email, password, role, name, bio, country, isVerified, status, isActive, hasCompletedOnboarding)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        email,
        hashedPassword,
        "SOI Staff",
        email === adminEmails[0] ? "Admin User" : "Platform Owner",
        "Platform Administrator",
        "Global",
        1,
        "approved",
        1,
        1
      );
    } else {
      // Ensure status is approved for existing admin
      await db.prepare("UPDATE users SET status = 'approved' WHERE email = ?").run(email);
    }
  }

  // 2. Seed Test User
  const userEmail = "user@example.com";
  const existingUser = await db.prepare("SELECT id FROM users WHERE email = ?").get(userEmail);

  if (!existingUser) {
    console.log("Seeding Test User...");
    await db.prepare(`
      INSERT INTO users (email, password, role, name, bio, country, isVerified, status, isActive, hasCompletedOnboarding)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userEmail,
      hashedPassword,
      "Entrepreneur",
      "Test User",
      "Aspiring Founder",
      "USA",
      0,
      "active",
      1,
      0
    );
  }

  // 3. Seed Premium User
  const premiumEmail = "premium@example.com";
  const existingPremium = await db.prepare("SELECT id FROM users WHERE email = ?").get(premiumEmail);

  if (!existingPremium) {
    console.log("Seeding Premium User...");
    await db.prepare(`
      INSERT INTO users (email, password, role, name, bio, country, isVerified, status, isActive, subscriptionStatus, hasCompletedOnboarding)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      premiumEmail,
      hashedPassword,
      "Entrepreneur",
      "Premium User",
      "Premium Member",
      "UK",
      1,
      "active",
      1,
      "active",
      1
    );
  }

  // Get User IDs for content creation
  const admin = await db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmails[0]) as { id: number };
  const user = await db.prepare("SELECT id FROM users WHERE email = ?").get(userEmail) as { id: number };
  const premium = await db.prepare("SELECT id FROM users WHERE email = ?").get(premiumEmail) as { id: number };

  // 4. Seed Posts (only if no posts exist for these users)
  const postCount = await db.prepare("SELECT COUNT(*) as count FROM posts WHERE userId IN (?, ?, ?)").get(admin.id, user.id, premium.id) as { count: number };
  
  if (Number(postCount.count) === 0) {
    console.log("Seeding Sample Posts...");
    const posts = [
      { userId: admin.id, content: "Welcome to Startup Olympus! We are excited to have you here.", hashtags: "#welcome #startup" },
      { userId: user.id, content: "Just started my journey here. Looking for co-founders!", hashtags: "#cofounder #networking" },
      { userId: premium.id, content: "Check out my new project in the Incubation center.", hashtags: "#incubation #launch" }
    ];

    const insertPost = db.prepare("INSERT INTO posts (userId, content, hashtags) VALUES (?, ?, ?)");
    for (const post of posts) {
      await insertPost.run(post.userId, post.content, post.hashtags);
    }
  }

  // 5. Seed Notifications
  const notifCount = await db.prepare("SELECT COUNT(*) as count FROM notifications WHERE userId IN (?, ?)").get(user.id, premium.id) as { count: number };

  if (Number(notifCount.count) === 0) {
    console.log("Seeding Sample Notifications...");
    const notifications = [
      { userId: user.id, type: "system", title: "Welcome", content: "Welcome to the platform! Complete your profile to get started." },
      { userId: premium.id, type: "system", title: "Subscription Active", content: "Your premium subscription is now active." }
    ];

    const insertNotification = db.prepare("INSERT INTO notifications (userId, type, title, content) VALUES (?, ?, ?, ?)");
    for (const n of notifications) {
      await insertNotification.run(n.userId, n.type, n.title, n.content);
    }
  }

  // 6. Seed Default Channels
  const channelCount = await db.prepare("SELECT COUNT(*) as count FROM channels").get() as { count: number };
  if (Number(channelCount.count) === 0) {
    console.log("Seeding Default Channels...");
    const channels = [
      { name: "announcements", description: "Official platform updates and news" },
      { name: "networking", description: "Connect with other founders and mentors" },
      { name: "fundraising", description: "Discuss investment and pitch decks" }
    ];

    const insertChannel = db.prepare("INSERT INTO channels (name, description) VALUES (?, ?)");
    for (const channel of channels) {
      await insertChannel.run(channel.name, channel.description);
    }
  }

  // 7. Seed Default Settings
  await db.prepare("INSERT INTO settings (key, value) VALUES ('auth_hero_image', ?) ON CONFLICT(key) DO NOTHING").run('/input_file_2.png');

  console.log("Database seeding check complete.");
}
