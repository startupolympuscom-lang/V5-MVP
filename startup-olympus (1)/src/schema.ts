import { DB } from './db.ts';

export async function initSchema(db: DB) {
  
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT,
      bio TEXT,
      country TEXT,
      avatar TEXT,
      isVerified INTEGER DEFAULT 0,
      status TEXT DEFAULT 'waitlist',
      isActive INTEGER DEFAULT 1,
      isPaymentExempt INTEGER DEFAULT 0,
      subscriptionStatus TEXT DEFAULT 'inactive',
      subscriptionId TEXT,
      subscriptionPlan TEXT,
      subscriptionExpiresAt DATETIME,
      googleId TEXT UNIQUE,
      lastSeen DATETIME DEFAULT CURRENT_TIMESTAMP,
      hasCompletedOnboarding INTEGER DEFAULT 0,
      linkedinUrl TEXT,
      websiteUrl TEXT,
      phoneNumber TEXT,
      startupName TEXT,
      startupRole TEXT
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      token TEXT NOT NULL,
      expiresAt DATETIME NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS startups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      website TEXT,
      yearFounded TEXT,
      location TEXT,
      sector TEXT,
      product TEXT,
      description TEXT,
      logo TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS startup_members (
      startupId INTEGER,
      userId INTEGER,
      role TEXT,
      PRIMARY KEY(startupId, userId),
      FOREIGN KEY(startupId) REFERENCES startups(id),
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      content TEXT,
      mediaUrl TEXT,
      mediaType TEXT,
      hashtags TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      postId INTEGER,
      userId INTEGER,
      content TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(postId) REFERENCES posts(id),
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS likes (
      postId INTEGER,
      userId INTEGER,
      type TEXT DEFAULT 'like',
      PRIMARY KEY(postId, userId)
    );

    CREATE TABLE IF NOT EXISTS connections (
      user1Id INTEGER,
      user2Id INTEGER,
      status TEXT,
      PRIMARY KEY(user1Id, user2Id)
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mentorId INTEGER,
      title TEXT,
      description TEXT,
      content TEXT,
      FOREIGN KEY(mentorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      courseId INTEGER,
      title TEXT,
      description TEXT,
      content TEXT,
      submissionRequirement TEXT,
      type TEXT, -- 'learning', 'deliverable', 'assessment'
      orderIndex INTEGER,
      videoUrl TEXT,
      youtubeUrl TEXT,
      mcqData TEXT,
      FOREIGN KEY(courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS module_progress (
      userId INTEGER,
      moduleId INTEGER,
      status TEXT, -- 'completed', 'pending_review'
      submissionText TEXT,
      submissionFile TEXT,
      feedback TEXT,
      grade INTEGER,
      PRIMARY KEY(userId, moduleId),
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(moduleId) REFERENCES modules(id)
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      courseId INTEGER,
      moduleId INTEGER,
      founderId INTEGER,
      content TEXT,
      submissionFile TEXT,
      status TEXT DEFAULT 'pending',
      feedback TEXT,
      grade INTEGER,
      FOREIGN KEY(courseId) REFERENCES courses(id),
      FOREIGN KEY(founderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS incubation_teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      creatorId INTEGER,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(creatorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS incubation_team_members (
      teamId INTEGER,
      userId INTEGER,
      FOREIGN KEY(teamId) REFERENCES incubation_teams(id) ON DELETE CASCADE,
      FOREIGN KEY(userId) REFERENCES users(id),
      PRIMARY KEY(teamId, userId)
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      courseId INTEGER,
      founderId INTEGER,
      status TEXT DEFAULT 'enrolled',
      PRIMARY KEY(courseId, founderId)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      type TEXT, -- 'message', 'connection_request', 'event', 'update', 'group_request'
      title TEXT,
      content TEXT,
      link TEXT,
      isRead INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      content TEXT,
      deadline TEXT,
      thumbnail TEXT,
      formUrl TEXT,
      websiteUrl TEXT,
      country TEXT
    );

    CREATE TABLE IF NOT EXISTS legal_library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      country TEXT,
      title TEXT,
      description TEXT,
      type TEXT,
      thumbnail TEXT,
      documentUrl TEXT
    );

    CREATE TABLE IF NOT EXISTS mentors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      name TEXT,
      bio TEXT,
      bookingLink TEXT,
      avatar TEXT,
      country TEXT,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS mentor_ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mentorId INTEGER,
      userId INTEGER,
      rating INTEGER,
      comment TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(mentorId) REFERENCES mentors(id) ON DELETE CASCADE,
      FOREIGN KEY(userId) REFERENCES users(id),
      UNIQUE(mentorId, userId)
    );

    CREATE TABLE IF NOT EXISTS mentor_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mentorId INTEGER,
      userId INTEGER,
      status TEXT DEFAULT 'requested', -- 'requested', 'confirmed', 'completed', 'cancelled'
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(mentorId) REFERENCES mentors(id) ON DELETE CASCADE,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS investors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      type TEXT,
      description TEXT,
      platformUrl TEXT,
      thumbnail TEXT
    );

    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      investorId INTEGER,
      startupName TEXT,
      description TEXT,
      FOREIGN KEY(investorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT
    );

    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      serviceId INTEGER,
      providerId INTEGER,
      name TEXT,
      description TEXT,
      price REAL DEFAULT 0,
      thumbnail TEXT,
      country TEXT,
      FOREIGN KEY(serviceId) REFERENCES services(id),
      FOREIGN KEY(providerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS toolbox_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      documentUrl TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS service_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      providerId INTEGER,
      founderId INTEGER,
      serviceName TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(providerId) REFERENCES users(id),
      FOREIGN KEY(founderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      description TEXT,
      thumbnail TEXT,
      creatorId INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(creatorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS group_members (
      groupId INTEGER,
      userId INTEGER,
      isAdmin INTEGER DEFAULT 0,
      role TEXT DEFAULT 'Member', -- 'Member', 'Admin', 'Contributor', etc.
      status TEXT DEFAULT 'member', -- 'member', 'pending'
      streakCount INTEGER DEFAULT 0,
      lastActivityDate DATETIME,
      totalPoints INTEGER DEFAULT 0,
      PRIMARY KEY(groupId, userId)
    );

    CREATE TABLE IF NOT EXISTS stride_sprints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      userId INTEGER,
      win1 TEXT,
      win2 TEXT,
      win3 TEXT,
      status1 INTEGER DEFAULT 0,
      status2 INTEGER DEFAULT 0,
      status3 INTEGER DEFAULT 0,
      weekNumber INTEGER,
      year INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(userId) REFERENCES users(id),
      UNIQUE(groupId, userId, weekNumber, year)
    );

    CREATE TABLE IF NOT EXISTS stride_milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      title TEXT,
      description TEXT,
      date TEXT,
      type TEXT, -- 'launch', 'funding', 'hire', 'other'
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS stride_pairs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      user1Id INTEGER,
      user2Id INTEGER,
      status TEXT DEFAULT 'active',
      weekNumber INTEGER,
      year INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(user1Id) REFERENCES users(id),
      FOREIGN KEY(user2Id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS stride_circles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      name TEXT,
      description TEXT,
      creatorId INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(creatorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS stride_circle_members (
      circleId INTEGER,
      userId INTEGER,
      PRIMARY KEY(circleId, userId),
      FOREIGN KEY(circleId) REFERENCES stride_circles(id) ON DELETE CASCADE,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS stride_playbooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      title TEXT,
      content TEXT,
      category TEXT,
      authorId INTEGER,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(authorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS stride_office_hours (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      mentorId INTEGER,
      title TEXT,
      startTime DATETIME,
      duration INTEGER, -- in minutes
      meetingUrl TEXT,
      status TEXT DEFAULT 'scheduled', -- 'scheduled', 'live', 'ended'
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(mentorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS cps_projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      name TEXT,
      description TEXT,
      status TEXT DEFAULT 'active',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS cps_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projectId INTEGER,
      title TEXT,
      description TEXT,
      assignedTo INTEGER,
      status TEXT DEFAULT 'todo',
      startDate DATE,
      endDate DATE,
      priority TEXT DEFAULT 'medium',
      isDueNotificationSent INTEGER DEFAULT 0,
      FOREIGN KEY(projectId) REFERENCES cps_projects(id),
      FOREIGN KEY(assignedTo) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS cps_task_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      taskId INTEGER,
      userId INTEGER,
      content TEXT,
      attachments TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(taskId) REFERENCES cps_tasks(id),
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS wallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER UNIQUE,
      balance REAL DEFAULT 0,
      referenceNumber TEXT UNIQUE,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creatorId INTEGER,
      title TEXT,
      description TEXT,
      type TEXT, -- 'event', 'workshop'
      date TEXT,
      startTime TEXT,
      endTime TEXT,
      location TEXT,
      maxParticipants INTEGER,
      status TEXT DEFAULT 'active',
      country TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(creatorId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventId INTEGER,
      userId INTEGER,
      status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'rejected'
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(eventId) REFERENCES events(id),
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fromWalletId INTEGER,
      toWalletId INTEGER,
      amount REAL,
      type TEXT, -- 'transfer', 'topup', 'purchase'
      description TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(fromWalletId) REFERENCES wallets(id),
      FOREIGN KEY(toWalletId) REFERENCES wallets(id)
    );

    CREATE TABLE IF NOT EXISTS channels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      description TEXT,
      creatorId INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channelId TEXT NOT NULL,
      senderId INTEGER NOT NULL,
      content TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(senderId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      mimeType TEXT,
      data BLOB,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS group_whiteboards (
      groupId INTEGER PRIMARY KEY,
      data TEXT,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS recruitment_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      startupName TEXT,
      country TEXT,
      city TEXT,
      industry TEXT,
      format TEXT,
      department TEXT,
      duration TEXT,
      mode TEXT,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS hidden_conversations (
      userId INTEGER,
      channelId TEXT,
      PRIMARY KEY(userId, channelId)
    );

    CREATE TABLE IF NOT EXISTS provider_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      providerId INTEGER,
      name TEXT,
      description TEXT,
      price REAL DEFAULT 0,
      FOREIGN KEY(providerId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      founderId INTEGER,
      groupId INTEGER,
      name TEXT,
      description TEXT,
      price REAL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(founderId) REFERENCES users(id),
      FOREIGN KEY(groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS sales_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      founderId INTEGER,
      groupId INTEGER,
      productId INTEGER,
      name TEXT,
      company TEXT,
      email TEXT,
      status TEXT DEFAULT 'lead',
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(founderId) REFERENCES users(id),
      FOREIGN KEY(groupId) REFERENCES groups(id),
      FOREIGN KEY(productId) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS investor_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      founderId INTEGER,
      groupId INTEGER,
      name TEXT,
      company TEXT,
      email TEXT,
      status TEXT DEFAULT 'leads',
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(founderId) REFERENCES users(id),
      FOREIGN KEY(groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS business_model_canvas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER NOT NULL,
      keyPartners TEXT DEFAULT '',
      keyActivities TEXT DEFAULT '',
      keyResources TEXT DEFAULT '',
      valuePropositions TEXT DEFAULT '',
      customerRelationships TEXT DEFAULT '',
      channels TEXT DEFAULT '',
      customerSegments TEXT DEFAULT '',
      costStructure TEXT DEFAULT '',
      revenueStreams TEXT DEFAULT '',
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS cap_table_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER NOT NULL,
      shareholderName TEXT NOT NULL,
      role TEXT NOT NULL,
      shares INTEGER NOT NULL,
      investmentAmount REAL,
      dateIssued DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS badge_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      badgeType TEXT,
      information TEXT,
      status TEXT DEFAULT 'pending',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS concierge_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      area TEXT,
      urgency TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending',
      adminNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS group_brand_logos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER NOT NULL,
      name TEXT,
      url TEXT,
      FOREIGN KEY (groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS group_brand_colors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER NOT NULL,
      name TEXT,
      hex TEXT,
      FOREIGN KEY (groupId) REFERENCES groups(id)
    );

    CREATE TABLE IF NOT EXISTS group_brand_fonts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER NOT NULL,
      name TEXT,
      family TEXT,
      url TEXT,
      FOREIGN KEY (groupId) REFERENCES groups(id)
    );

    INSERT INTO settings (key, value) VALUES ('waitlist_enabled', 'true') ON CONFLICT(key) DO NOTHING;
    CREATE TABLE IF NOT EXISTS stride_activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      groupId INTEGER,
      userId INTEGER,
      activityDate TEXT, -- YYYY-MM-DD
      pointsEarned INTEGER DEFAULT 0,
      UNIQUE(groupId, userId, activityDate)
    );
  `);

  // Run migrations (addColumn)
  await addColumn(db, 'users', 'lastSeen', "DATETIME DEFAULT CURRENT_TIMESTAMP");
  await addColumn(db, 'users', 'isVerified', "INTEGER DEFAULT 0");
  await addColumn(db, 'users', 'status', "TEXT DEFAULT 'waitlist'");
  await addColumn(db, 'users', 'googleId', "TEXT");
  await addColumn(db, 'users', 'isPaymentExempt', "INTEGER DEFAULT 0");
  await addColumn(db, 'users', 'subscriptionStatus', "TEXT DEFAULT 'inactive'");
  await addColumn(db, 'users', 'subscriptionId', "TEXT");
  await addColumn(db, 'users', 'subscriptionPlan', "TEXT");
  await addColumn(db, 'users', 'subscriptionExpiresAt', "DATETIME");
  await addColumn(db, 'users', 'hasCompletedOnboarding', "INTEGER DEFAULT 0");
  await addColumn(db, 'users', 'startupName', "TEXT");
  await addColumn(db, 'users', 'linkedinUrl', "TEXT");
  await addColumn(db, 'users', 'websiteUrl', "TEXT");
  await addColumn(db, 'users', 'phoneNumber', "TEXT");
  await addColumn(db, 'users', 'startupRole', "TEXT");
  
  // Ensure unique index for googleId
  await db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_googleId ON users(googleId)");

  await addColumn(db, 'submissions', 'moduleId', "INTEGER");
  await addColumn(db, 'submissions', 'submissionFile', "TEXT");
  await addColumn(db, 'modules', 'videoUrl', "TEXT");
  await addColumn(db, 'modules', 'youtubeUrl', "TEXT");
  await addColumn(db, 'module_progress', 'submissionFile', "TEXT");
  await addColumn(db, 'modules', 'submissionRequirement', "TEXT");
  await addColumn(db, 'companies', 'providerId', "INTEGER");
  await addColumn(db, 'opportunities', 'content', "TEXT");
  await addColumn(db, 'opportunities', 'thumbnail', "TEXT");
  await addColumn(db, 'opportunities', 'formUrl', "TEXT");
  await addColumn(db, 'opportunities', 'websiteUrl', "TEXT");
  await addColumn(db, 'opportunities', 'country', "TEXT");
  await addColumn(db, 'events', 'country', "TEXT");
  await addColumn(db, 'mentors', 'avatar', "TEXT");
  await addColumn(db, 'group_members', 'isAdmin', "INTEGER DEFAULT 0");
  await addColumn(db, 'group_members', 'role', "TEXT DEFAULT 'Member'");
  await addColumn(db, 'group_members', 'status', "TEXT DEFAULT 'member'");
  await addColumn(db, 'group_members', 'streakCount', "INTEGER DEFAULT 0");
  await addColumn(db, 'group_members', 'lastActivityDate', "DATETIME");
  await addColumn(db, 'group_members', 'totalPoints', "INTEGER DEFAULT 0");
  await addColumn(db, 'groups', 'level', "INTEGER DEFAULT 1");
  await addColumn(db, 'groups', 'exp', "INTEGER DEFAULT 0");
  await addColumn(db, 'posts', 'mediaUrl', "TEXT");
  await addColumn(db, 'posts', 'mediaType', "TEXT");
  await addColumn(db, 'posts', 'hashtags', "TEXT");
  await addColumn(db, 'notifications', 'link', "TEXT");
  await addColumn(db, 'notifications', 'type', "TEXT");
  await addColumn(db, 'notifications', 'title', "TEXT");
  await addColumn(db, 'notifications', 'content', "TEXT");
  await addColumn(db, 'notifications', 'isRead', "INTEGER DEFAULT 0");
  await addColumn(db, 'likes', 'type', "TEXT DEFAULT 'like'");
  await addColumn(db, 'cps_tasks', 'isDueNotificationSent', "INTEGER DEFAULT 0");
  await addColumn(db, 'groups', 'thumbnail', "TEXT");
  await addColumn(db, 'legal_library', 'thumbnail', "TEXT");
  await addColumn(db, 'legal_library', 'documentUrl', "TEXT");
  await addColumn(db, 'investors', 'thumbnail', "TEXT");
  await addColumn(db, 'investors', 'country', "TEXT");
  await addColumn(db, 'companies', 'thumbnail', "TEXT");
  await addColumn(db, 'companies', 'price', "REAL DEFAULT 0");
  await addColumn(db, 'companies', 'country', "TEXT");
  await addColumn(db, 'submissions', 'grade', "INTEGER");
  await addColumn(db, 'submissions', 'isShared', "INTEGER DEFAULT 0");
  await addColumn(db, 'submissions', 'comments', "TEXT");
  await addColumn(db, 'submissions', 'feedbackFile', "TEXT");
  await addColumn(db, 'module_progress', 'grade', "INTEGER");
  await addColumn(db, 'modules', 'mcqData', "TEXT");
  await addColumn(db, 'recruitment_requests', 'academicQualification', "TEXT");
  await addColumn(db, 'recruitment_requests', 'skillsRequired', "TEXT");
  await addColumn(db, 'recruitment_requests', 'yearsOfExperience', "TEXT");
  await addColumn(db, 'products', 'groupId', "INTEGER");
  await addColumn(db, 'sales_leads', 'groupId', "INTEGER");
  await addColumn(db, 'investor_leads', 'followUpDate', "TEXT");
  await addColumn(db, 'sales_leads', 'followUpDate', "TEXT");
  await addColumn(db, 'investor_leads', 'comments', "TEXT");
  await addColumn(db, 'sales_leads', 'comments', "TEXT");
  await addColumn(db, 'cps_tasks', 'comments', "TEXT");
  await addColumn(db, 'users', 'badge', "TEXT");
  await addColumn(db, 'channels', 'creatorId', "INTEGER");

  // Create default SOI Staff user if none exists
  const staffExists = await db.prepare("SELECT id FROM users WHERE role = 'SOI Staff'").get();
  if (!staffExists) {
    const bcrypt = await import('bcryptjs');
    const hashedPassword = bcrypt.default.hashSync('staff123', 10);
    const result = await db.prepare("INSERT INTO users (email, password, role, name, status, isVerified, hasCompletedOnboarding) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      'staff@startupolympus.com', hashedPassword, 'SOI Staff', 'SOI Admin', 'approved', 1, 1
    );
    const userId = result.lastInsertRowid;
    const refNum = 'SOI-' + Math.random().toString(36).substring(2, 10).toUpperCase();
    await db.prepare("INSERT INTO wallets (userId, balance, referenceNumber) VALUES (?, ?, ?)").run(userId, 0, refNum);
    console.log("Created default SOI Staff user: staff@startupolympus.com / staff123");
  }
}

async function addColumn(db: DB, table: string, column: string, type: string) {
  try {
    // Check if column exists using PRAGMA table_info
    const columns: any[] = await db.prepare(`PRAGMA table_info(${table})`).all();
    const exists = columns.some(c => c.name.toLowerCase() === column.toLowerCase());
    
    if (!exists) {
      console.log(`Adding column ${column} to ${table}...`);
      await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    }
  } catch (e) {
    // Ignore "duplicate column name" errors
    if (e instanceof Error && (e.message.includes('duplicate column name') || e.message.includes('already exists'))) {
      return;
    }
    console.error(`Error adding column ${column} to ${table}:`, e);
  }
}
