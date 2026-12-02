import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
  increment
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDoc98dsN7n-5t0f7aKAup2sKTijNXc6ew",
  authDomain: "susugram-f5468.firebaseapp.com",
  projectId: "susugram-f5468",
  storageBucket: "susugram-f5468.firebasestorage.app",
  messagingSenderId: "937727021077",
  appId: "1:937727021077:web:c9e4a08c8c8b417458fe1c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Local keys kept in sync for instant UI rendering
const LOCAL_KEYS = {
  appsList: "susu_admin_applications_v1",
  singleApp: "susuApplicationRecordV1",
  inboxMap: "susu_official_inbox_by_ref_v1",
  bellUnread: "susu_applicant_bell_unread_v1",
  homeNotif: "susugram_home_notification",
  profileStats: "susu_profile_stats_v1",
  directoryRoles: "susu_directory_roles_v1",
  likes: "susugram_feed_likes_v1",
  comments: "susugram_feed_comments_v1",
  visits: "susu_site_visits_v1",
  logs: "susu_admin_activity_logs_v1"
};

LOCAL_KEYS.takenGroups = "susu_directory_taken_groups_v1";


let authReadyPromise = null;

function ensureAnonAuth() {
  if (authReadyPromise) return authReadyPromise;
  authReadyPromise = new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, async (user) => {
      if (user) {
        stop();
        resolve(user);
        return;
      }
      try {
        const cred = await signInAnonymously(auth);
        stop();
        resolve(cred.user);
      } catch (err) {
        console.warn("Anonymous auth fallback:", err);
        stop();
        resolve(null);
      }
    });
  });
  return authReadyPromise;
}

function readLocal(key, fallback) {
  try {
    const val = JSON.parse(localStorage.getItem(key) || "null");
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// =====================================================
// 1. GLOBAL STATS (VISITS & PROFILE FOLLOWERS)
// =====================================================
async function recordCloudVisit() {
  await ensureAnonAuth();
  if (sessionStorage.getItem("susu_cloud_visit_counted")) {
    const snap = await getDoc(doc(db, "stats", "global"));
    const visits = snap.exists() ? Number(snap.data().visits || 0) : 0;
    localStorage.setItem(LOCAL_KEYS.visits, String(visits));
    return visits;
  }

  const ref = doc(db, "stats", "global");
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const currentLocal = Number(localStorage.getItem(LOCAL_KEYS.visits) || "0");
    await setDoc(ref, {
      visits: currentLocal + 1,
      followers: 150,
      following: 5,
      updatedAt: new Date().toISOString()
    });
  } else {
    await updateDoc(ref, {
      visits: increment(1),
      updatedAt: new Date().toISOString()
    });
  }

  sessionStorage.setItem("susu_cloud_visit_counted", "1");
  const updated = await getDoc(ref);
  const nextVisits = updated.exists() ? Number(updated.data().visits || 0) : 1;
  localStorage.setItem(LOCAL_KEYS.visits, String(nextVisits));
  return nextVisits;
}

async function fetchGlobalStats() {
  await ensureAnonAuth();
  const snap = await getDoc(doc(db, "stats", "global"));
  if (!snap.exists()) {
    return {
      visits: Number(localStorage.getItem(LOCAL_KEYS.visits) || "0"),
      ...readLocal(LOCAL_KEYS.profileStats, { followers: 150, following: 5 })
    };
  }
  const data = snap.data();
  const statsObj = {
    visits: Number(data.visits || 0),
    followers: Number(data.followers ?? 150),
    following: Number(data.following ?? 5)
  };
  localStorage.setItem(LOCAL_KEYS.visits, String(statsObj.visits));
  writeLocal(LOCAL_KEYS.profileStats, {
    followers: statsObj.followers,
    following: statsObj.following
  });
  return statsObj;
}

async function saveCloudProfileStats(followers, following) {
  await ensureAnonAuth();
  const cleanFollowers = Math.max(0, Number(followers) || 0);
  const cleanFollowing = Math.max(0, Number(following) || 0);
  const ref = doc(db, "stats", "global");
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      visits: Number(localStorage.getItem(LOCAL_KEYS.visits) || "0"),
      followers: cleanFollowers,
      following: cleanFollowing,
      updatedAt: new Date().toISOString()
    });
  } else {
    await updateDoc(ref, {
      followers: cleanFollowers,
      following: cleanFollowing,
      updatedAt: new Date().toISOString()
    });
  }
  writeLocal(LOCAL_KEYS.profileStats, {
    followers: cleanFollowers,
    following: cleanFollowing
  });
}

// =====================================================
// 2. APPLICATIONS
// =====================================================
async function submitCloudApplication(record) {
  await ensureAnonAuth();
  const refId = record.reference;
  const entry = {
    id: refId,
    reference: refId,
    rpName: record.answers?.preferredName || "Applicant",
    role: record.answers?.intendedRole || "Not specified",
    placement: record.answers?.placement || "Student",
    whatsapp: record.answers?.phoneNumber || "",
    status: "pending",
    letterSent: false,
    submittedAt: record.submittedAt || new Date().toISOString(),
    route: record.route || record.answers?.route || "new",
    answers: record.answers || {},
    conditionalValues: record.conditionalValues || {},
    history: [
      {
        text: "Submitted application",
        at: record.submittedAt || new Date().toISOString()
      }
    ]
  };

  await setDoc(doc(db, "applications", refId), entry);

  const localList = readLocal(LOCAL_KEYS.appsList, []).filter(
    (a) => a.reference !== refId
  );
  localList.unshift(entry);
  writeLocal(LOCAL_KEYS.appsList, localList);
  return entry;
}

async function fetchCloudApplications() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "applications"));
  const list = [];
  snap.forEach((d) => list.push(d.data()));
  list.sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")));
  writeLocal(LOCAL_KEYS.appsList, list);
  return list;
}

async function updateCloudApplication(refId, patch) {
  await ensureAnonAuth();
  await updateDoc(doc(db, "applications", refId), patch);
  const localList = readLocal(LOCAL_KEYS.appsList, []);
  const idx = localList.findIndex((a) => a.reference === refId);
  if (idx !== -1) {
    localList[idx] = Object.assign({}, localList[idx], patch);
    writeLocal(LOCAL_KEYS.appsList, localList);
  }
}

// =====================================================
// 3. OFFICIAL INBOX & BELL "1" BADGE
// =====================================================
async function fetchCloudInboxByRef(refId) {
  await ensureAnonAuth();
  if (!refId) return { messages: [], unread: false };
  const snap = await getDoc(doc(db, "inboxThreads", refId));
  if (!snap.exists()) return { messages: [], unread: false };
  const data = snap.data();
  return {
    messages: Array.isArray(data.messages) ? data.messages : [],
    unread: Boolean(data.unread)
  };
}

async function saveCloudInboxThread(refId, messages, unread) {
  await ensureAnonAuth();
  await setDoc(
    doc(db, "inboxThreads", refId),
    {
      reference: refId,
      messages: Array.isArray(messages) ? messages : [],
      unread: Boolean(unread),
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );

  const map = readLocal(LOCAL_KEYS.inboxMap, {});
  map[refId] = Array.isArray(messages) ? messages : [];
  writeLocal(LOCAL_KEYS.inboxMap, map);

  const bellMap = readLocal(LOCAL_KEYS.bellUnread, {});
  bellMap[refId] = Boolean(unread);
  writeLocal(LOCAL_KEYS.bellUnread, bellMap);
}

async function markCloudInboxRead(refId) {
  await ensureAnonAuth();
  if (!refId) return;
  await setDoc(
    doc(db, "inboxThreads", refId),
    { unread: false, readAt: new Date().toISOString() },
    { merge: true }
  );
  const bellMap = readLocal(LOCAL_KEYS.bellUnread, {});
  bellMap[refId] = false;
  writeLocal(LOCAL_KEYS.bellUnread, bellMap);
}

// =====================================================
// 4. DIRECTORY ROLES & VACANCIES
// =====================================================
async function fetchCloudDirectoryRoles() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "directoryRoles"));
  const roles = [];
  snap.forEach((d) => roles.push(d.data()));
  if (roles.length) {
    writeLocal(LOCAL_KEYS.directoryRoles, roles);
  }
  return roles;
}

async function upsertCloudDirectoryRole(roleObj) {
  await ensureAnonAuth();
  await setDoc(doc(db, "directoryRoles", roleObj.id), roleObj);
}

async function deleteCloudDirectoryRole(roleId) {
  await ensureAnonAuth();
  await deleteDoc(doc(db, "directoryRoles", roleId));
}

async function fetchCloudTakenGroups() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "directoryTakenGroups"));
  const groups = [];
  snap.forEach((d) => {
    const data = d.data() || {};
    const groupName = String(data.group || d.id || "").trim();
    if (groupName) {
      groups.push({ id: d.id, group: groupName, updatedAt: data.updatedAt || "" });
    }
  });
  writeLocal(LOCAL_KEYS.takenGroups, groups);
  return groups;
}

async function upsertCloudTakenGroup(groupName) {
  await ensureAnonAuth();
  const clean = String(groupName || "").trim();
  if (!clean) return;
  const docId = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "group";
  await setDoc(doc(db, "directoryTakenGroups", docId), {
    id: docId,
    group: clean,
    updatedAt: new Date().toISOString()
  });
}

async function deleteCloudTakenGroup(groupName) {
  await ensureAnonAuth();
  const clean = String(groupName || "").trim();
  if (!clean) return;
  const docId = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "group";
  await deleteDoc(doc(db, "directoryTakenGroups", docId));
}


// =====================================================
// 5. LIKES & COMMENTS
// =====================================================
async function fetchCloudLikes() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "postLikes"));
  const map = readLocal(LOCAL_KEYS.likes, {});
  snap.forEach((d) => {
    const data = d.data();
    const prev = map[d.id] || { liked: false, count: 0 };
    map[d.id] = {
      count: Number(data.count ?? prev.count ?? 0),
      liked: Boolean(prev.liked)
    };
  });
  writeLocal(LOCAL_KEYS.likes, map);
  return map;
}

async function setCloudPostLikeCount(postId, count) {
  await ensureAnonAuth();
  await setDoc(
    doc(db, "postLikes", postId),
    { postId, count: Math.max(0, Number(count) || 0), updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

async function fetchCloudCommentsByPost(postId) {
  await ensureAnonAuth();
  const snap = await getDoc(doc(db, "postComments", postId));
  const list = snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : [];
  const all = readLocal(LOCAL_KEYS.comments, {});
  all[postId] = list;
  writeLocal(LOCAL_KEYS.comments, all);
  return list;
}

async function fetchAllCloudComments() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "postComments"));
  const all = readLocal(LOCAL_KEYS.comments, {});
  snap.forEach((d) => {
    const data = d.data() || {};
    const postId = data.postId || d.id;
    all[postId] = Array.isArray(data.items) ? data.items : [];
  });
  writeLocal(LOCAL_KEYS.comments, all);
  return all;
}


async function saveCloudCommentsByPost(postId, items) {
  await ensureAnonAuth();
  await setDoc(doc(db, "postComments", postId), {
    postId,
    items: Array.isArray(items) ? items : [],
    updatedAt: new Date().toISOString()
  });
  const all = readLocal(LOCAL_KEYS.comments, {});
  all[postId] = Array.isArray(items) ? items : [];
  writeLocal(LOCAL_KEYS.comments, all);
}

// =====================================================
// 6. ADMIN ACTIVITY LOG
// =====================================================
async function pushCloudActivityLog(logEntry) {
  await ensureAnonAuth();
  await setDoc(doc(db, "activityLogs", logEntry.id), logEntry);
}

async function fetchCloudActivityLogs() {
  await ensureAnonAuth();
  const snap = await getDocs(collection(db, "activityLogs"));
  const logs = [];
  snap.forEach((d) => logs.push(d.data()));
  logs.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  const trimmed = logs.slice(0, 200);
  writeLocal(LOCAL_KEYS.logs, trimmed);
  return trimmed;
}

window.SUSU_CLOUD = {
  auth,
  db,
  ensureAnonAuth,
  recordCloudVisit,
  fetchGlobalStats,
  saveCloudProfileStats,
  submitCloudApplication,
  fetchCloudApplications,
  updateCloudApplication,
  fetchCloudInboxByRef,
  saveCloudInboxThread,
  markCloudInboxRead,
  fetchCloudDirectoryRoles,
  upsertCloudDirectoryRole,
  deleteCloudDirectoryRole,
  fetchCloudTakenGroups,
  upsertCloudTakenGroup,
  deleteCloudTakenGroup,
  fetchCloudLikes,
  setCloudPostLikeCount,
  fetchCloudCommentsByPost,
  fetchAllCloudComments,
  saveCloudCommentsByPost,
  pushCloudActivityLog,
  fetchCloudActivityLogs,
  onSnapshot,
  doc,
  collection
};
