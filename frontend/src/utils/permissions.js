export function hasRole(user, role) {
  return Array.isArray(user?.roles) && user.roles.includes(role);
}

export function isAdmin(user) {
  return hasRole(user, "ADMIN");
}

export function isEmployee(user) {
  return hasRole(user, "EMPLOYEE");
}

export function canManageAnnouncements(user) {
  return isAdmin(user);
}
