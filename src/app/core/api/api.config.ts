export const API_BASE = 'http://localhost:8080/api';

export const API = {
  /* ===================== AUTH ===================== */
  auth: {
    login: `${API_BASE}/auth/login`,
    register: `${API_BASE}/auth/register`,
  },

  /* ===================== USERS ===================== */
  users: {
    me: `${API_BASE}/users/me`,
    myGroups: `${API_BASE}/users/me/groups`,
    updateMe: `${API_BASE}/users/me`,
    getLanguage: `${API_BASE}/users/me/language`,
    changeLanguage: `${API_BASE}/users/me/language`,

    updateRole: (id: number) => `${API_BASE}/users/${id}/role`,
    updateEnabled: (id: number) => `${API_BASE}/users/${id}/enabled`,
    delete: (id: number) => `${API_BASE}/users/${id}`,
  },
  admin: {
    listAll: `${API_BASE}/users`,
  dashboardSummary: `${API_BASE}/admin/dashboard/summary`,
},


  /* ===================== GROUPS ===================== */
  groups: {
    listMine: `${API_BASE}/groups`,
    details: (groupId: number) => `${API_BASE}/groups/${groupId}`,

    // admin list + enable/disable + delete (kama ulivyo-set)
    adminListAll: `${API_BASE}/groups/admin`,
    setEnabled: (groupId: number) => `${API_BASE}/groups/${groupId}/enabled`,
    delete: (groupId: number) => `${API_BASE}/groups/${groupId}`,

    // ✅ members endpoints (NEW)
    members: (groupId: number) => `${API_BASE}/groups/${groupId}/members`,
    removeMember: (groupId: number, memberUserId: number) =>
      `${API_BASE}/groups/${groupId}/members/${memberUserId}`,
  },

  /* ===================== CYCLES ===================== */
 cycle: {
  active: (groupId: number) => `${API_BASE}/groups/${groupId}/cycle`,
  roundSummary: (groupId: number) => `${API_BASE}/groups/${groupId}/cycle/round`,
  roundContributions: (groupId: number, roundNo: number) =>
    `${API_BASE}/groups/${groupId}/cycle/round/${roundNo}/contributions`,

  start: (groupId: number) => `${API_BASE}/groups/${groupId}/cycle/start`,
  contribute: (groupId: number) => `${API_BASE}/groups/${groupId}/contribute`,
  confirmPayout: (groupId: number) => `${API_BASE}/groups/${groupId}/cycle/payout/confirm`,

  history: (groupId: number) => `${API_BASE}/groups/${groupId}/cycles`,
  details: (groupId: number, cycleId: number) => `${API_BASE}/groups/${groupId}/cycles/${cycleId}`,
},

  /* ===================== PAYMENTS ===================== */
  payments: {
  adminListAll: `${API_BASE}/payments/admin`,
    markPaid: (contributionId: number) =>
    `${API_BASE}/payments/contributions/${contributionId}/mark-paid`,
  byContribution: (contributionId: number) =>
    `${API_BASE}/payments/contributions/${contributionId}`,
  ping: `${API_BASE}/payments/ping`,
  },


  /* ===================== BILLING ===================== */
  billing: {
    summary: (groupId: number) => `${API_BASE}/billing/groups/${groupId}/summary`,
    round: (groupId: number, roundNo: number) =>
      `${API_BASE}/billing/groups/${groupId}/round/${roundNo}`,
    unpaid: (groupId: number) => `${API_BASE}/billing/groups/${groupId}/unpaid`,
    
  },
};
