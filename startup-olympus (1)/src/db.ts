
import { Pool } from 'pg';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let connectionString = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
let pool: Pool | null = null;
let sqliteDb: Database.Database | null = null;

if (connectionString) {
  // If it's a Supabase URL and using port 5432, try to switch to 6543 (Transaction Mode)
  // which is much better for connection pooling and avoids "MaxClientsInSessionMode" error.
  if (connectionString.includes('supabase.co') && connectionString.includes(':5432')) {
    console.log("DB: Detected Supabase Session Mode (5432). Switching to Transaction Mode (6543) for better pooling.");
    connectionString = connectionString.replace(':5432', ':6543');
  }

  const masked = connectionString.replace(/:[^:@]+@/, ':****@');
  console.log(`DB: Using PostgreSQL connection string: ${masked}`);
  pool = new Pool({
    connectionString,
    max: 2, // Even more conservative to avoid "MaxClientsInSessionMode"
    idleTimeoutMillis: 10000, // Faster timeout for idle clients
    connectionTimeoutMillis: 5000,
    ssl: {
      rejectUnauthorized: false
    }
  });
  
  pool.on('error', (err, client) => {
    const message = err.message.toLowerCase();
    if (
      message.includes('connection closed') || 
      message.includes('terminating connection') ||
      message.includes('connection terminated unexpectedly') ||
      message.includes('eof')
    ) {
      // Ignore expected idle connection closures from Supabase/PostgreSQL
      return;
    }
    console.error('Unexpected error on idle client', err);
  });
} else {
  console.log("DB: No connection string found, falling back to SQLite.");
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  sqliteDb = new Database(path.join(dataDir, 'database.sqlite'));
  sqliteDb.pragma('journal_mode = WAL');
}

const camelCaseMap: Record<string, string> = {
  isverified: 'isVerified',
  isactive: 'isActive',
  ispaymentexempt: 'isPaymentExempt',
  subscriptionstatus: 'subscriptionStatus',
  subscriptionid: 'subscriptionId',
  subscriptionplan: 'subscriptionPlan',
  subscriptionexpiresat: 'subscriptionExpiresAt',
  googleid: 'googleId',
  lastseen: 'lastSeen',
  hascompletedonboarding: 'hasCompletedOnboarding',
  userid: 'userId',
  mediaurl: 'mediaUrl',
  mediatype: 'mediaType',
  mimetype: 'mimeType',
  createdat: 'createdAt',
  postid: 'postId',
  mentorid: 'mentorId',
  courseid: 'courseId',
  submissionrequirement: 'submissionRequirement',
  orderindex: 'orderIndex',
  videourl: 'videoUrl',
  youtubeurl: 'youtubeUrl',
  moduleid: 'moduleId',
  submissiontext: 'submissionText',
  submissionfile: 'submissionFile',
  founderid: 'founderId',
  isread: 'isRead',
  formurl: 'formUrl',
  websiteurl: 'websiteUrl',
  bookinglink: 'bookingLink',
  platformurl: 'platformUrl',
  investorid: 'investorId',
  startupname: 'startupName',
  serviceid: 'serviceId',
  providerid: 'providerId',
  servicename: 'serviceName',
  creatorid: 'creatorId',
  groupid: 'groupId',
  isadmin: 'isAdmin',
  projectid: 'projectId',
  assignedto: 'assignedTo',
  startdate: 'startDate',
  enddate: 'endDate',
  isduenotificationsent: 'isDueNotificationSent',
  referencenumber: 'referenceNumber',
  starttime: 'startTime',
  endtime: 'endTime',
  maxparticipants: 'maxParticipants',
  eventid: 'eventId',
  fromwalletid: 'fromWalletId',
  towalletid: 'toWalletId',
  supabase_id: 'supabase_id',
  mcqdata: 'mcqData',
  documenturl: 'documentUrl',
  taskid: 'taskId',
  channelid: 'channelId',
  senderid: 'senderId',
  sendername: 'senderName',
  senderavatar: 'senderAvatar',
  updatedat: 'updatedAt',
  academicqualification: 'academicQualification',
  skillsrequired: 'skillsRequired',
  yearsofexperience: 'yearsOfExperience',
  
  // Aliases
  likescount: 'likesCount',
  isliked: 'isLiked',
  username: 'userName',
  userrole: 'userRole',
  useravatar: 'userAvatar',
  user1id: 'user1Id',
  user2id: 'user2Id',
  user1name: 'user1Name',
  user1avatar: 'user1Avatar',
  user1role: 'user1Role',
  user2name: 'user2Name',
  user2avatar: 'user2Avatar',
  user2role: 'user2Role',
  creatorname: 'creatorName',
  membercount: 'memberCount',
  membershipstatus: 'membershipStatus',
  assignedtoname: 'assignedToName',
  mentorname: 'mentorName',
  modulecount: 'moduleCount',
  foundername: 'founderName',
  coursetitle: 'courseTitle',
  moduletitle: 'moduleTitle',
  participantcount: 'participantCount',
  userregistrationstatus: 'userRegistrationStatus',
  useremail: 'userEmail',
  fromusername: 'fromUserName',
  tousername: 'toUserName',
  likescount_: 'likesCount',
  isliked_: 'isLiked',
  reviewcount: 'reviewCount',
  founderemail: 'founderEmail',
  badgetype: 'badgeType',
  userbadge: 'userBadge'
};

function mapRow(row: any) {
  if (!row) return row;
  const newRow: any = {};
  for (const key in row) {
    newRow[camelCaseMap[key] || key] = row[key];
  }
  return newRow;
}

export class DB {
  constructor() {
    console.log(pool ? "Connected to PostgreSQL database." : "Connected to SQLite database.");
  }

  prepare(sql: string) {
    if (sqliteDb) {
      const stmt = sqliteDb.prepare(sql);
      return {
        get: async (...params: any[]) => stmt.get(...params),
        all: async (...params: any[]) => stmt.all(...params),
        run: async (...params: any[]) => stmt.run(...params)
      };
    }

    // PostgreSQL logic
    let i = 1;
    let pgSql = sql.replace(/\?/g, () => `$${i++}`);

    const tablesWithoutId = ['likes', 'connections', 'module_progress', 'enrollments', 'group_members', 'settings', 'startup_members', 'group_whiteboards', 'hidden_conversations', 'incubation_team_members', 'stride_circle_members', 'password_resets'];
    const match = pgSql.match(/INSERT\s+INTO\s+([a-zA-Z0-9_]+)/i);
    if (match) {
      const table = match[1].toLowerCase();
      if (!tablesWithoutId.includes(table) && !pgSql.toUpperCase().includes('RETURNING')) {
        if (!pgSql.toUpperCase().includes('ON CONFLICT')) {
          pgSql += ' RETURNING id';
        }
      }
    }

    return {
      get: async (...params: any[]) => {
        const safeParams = params.map(p => p === undefined ? null : p);
        try {
          const res = await pool!.query(pgSql, safeParams);
          return mapRow(res.rows[0]);
        } catch (e) {
          console.error("DB Get Error:", e, pgSql, safeParams);
          throw e;
        }
      },
      all: async (...params: any[]) => {
        const safeParams = params.map(p => p === undefined ? null : p);
        try {
          const res = await pool!.query(pgSql, safeParams);
          return res.rows.map(mapRow);
        } catch (e) {
          console.error("DB All Error:", e, pgSql, safeParams);
          throw e;
        }
      },
      run: async (...params: any[]) => {
        const safeParams = params.map(p => p === undefined ? null : p);
        try {
          const res = await pool!.query(pgSql, safeParams);
          return {
            changes: res.rowCount,
            lastInsertRowid: res.rows[0]?.id
          };
        } catch (e) {
          console.error("DB Run Error:", e, pgSql, safeParams);
          throw e;
        }
      }
    };
  }

  async exec(sql: string) {
    if (sqliteDb) {
      sqliteDb.exec(sql);
    } else {
      await pool!.query(sql);
    }
  }

  async close() {
    if (sqliteDb) {
      sqliteDb.close();
    } else {
      await pool!.end();
    }
  }
}

let dbInstance: DB | null = null;

export function getDb() {
  if (!dbInstance) {
    dbInstance = new DB();
  }
  return dbInstance;
}

export function isPostgres() {
  return pool !== null;
}
