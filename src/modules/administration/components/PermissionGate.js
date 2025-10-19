import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '../utils/permissions';

/**
 * PermissionGate Component
 *
 * Conditionally renders children based on user permissions
 *
 * Usage:
 * <PermissionGate permission="canCreatePatient">
 *   <Button>Add Patient</Button>
 * </PermissionGate>
 *
 * Multiple permissions (any):
 * <PermissionGate permissions={['canEditPatient', 'canCreatePatient']} requireAll={false}>
 *   <Button>Manage Patients</Button>
 * </PermissionGate>
 *
 * Multiple permissions (all):
 * <PermissionGate permissions={['canEditPatient', 'canViewPatientBilling']} requireAll={true}>
 *   <Button>Edit & Bill</Button>
 * </PermissionGate>
 */
export default function PermissionGate({
  children,
  permission = null,
  permissions = [],
  requireAll = false,
  fallback = null,
}) {
  const { user } = useContext(AuthContext);

  if (!user) {
    return fallback;
  }

  let hasAccess = false;

  if (permission) {
    // Single permission check
    hasAccess = hasPermission(user, permission);
  } else if (permissions.length > 0) {
    // Multiple permissions check
    hasAccess = requireAll
      ? hasAllPermissions(user, permissions)
      : hasAnyPermission(user, permissions);
  } else {
    // No permissions specified, allow by default
    hasAccess = true;
  }

  return hasAccess ? children : fallback;
}
