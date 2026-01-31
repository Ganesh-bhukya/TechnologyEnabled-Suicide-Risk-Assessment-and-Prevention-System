/**
 * Role-Based Access Control Middleware
 * 
 * Protects routes based on user roles:
 * - student: Basic access
 * - counselor: Can view student data
 * - admin: Full system access
 */

const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

/**
 * Get user role from userId
 */
async function getUserRole(userId) {
    try {
        const user = await User.getUserByUserId(userId);
        return user ? user.role : null;
    } catch (error) {
        console.error('Error getting user role:', error);
        return null;
    }
}

/**
 * Middleware to require specific role
 */
function requireRole(...allowedRoles) {
    return async (req, res, next) => {
        try {
            const userId = req.params.userId || req.body.userId || req.query.userId;

            if (!userId) {
                return res.status(400).json({
                    success: false,
                    error: 'userId is required'
                });
            }

            const userRole = await getUserRole(userId);

            if (!userRole) {
                return res.status(404).json({
                    success: false,
                    error: 'User not found'
                });
            }

            if (!allowedRoles.includes(userRole)) {
                // Log unauthorized access attempt
                await AuditLog.log({
                    userId,
                    action: 'admin_action',
                    resourceType: 'system',
                    success: false,
                    errorMessage: `Unauthorized access attempt - required role: ${allowedRoles.join(' or ')}`,
                    metadata: { userRole, requiredRoles: allowedRoles },
                    ipAddress: req.ip
                });

                return res.status(403).json({
                    success: false,
                    error: 'Insufficient permissions',
                    required: allowedRoles,
                    current: userRole
                });
            }

            // Attach role to request
            req.userRole = userRole;
            req.userId = userId;
            next();
        } catch (error) {
            console.error('Role middleware error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to check permissions',
                message: error.message
            });
        }
    };
}

/**
 * Middleware to require admin role
 */
function requireAdmin() {
    return requireRole('admin');
}

/**
 * Middleware to require counselor or admin role
 */
function requireCounselorOrAdmin() {
    return requireRole('counselor', 'admin');
}

/**
 * Check if user is admin
 */
async function isAdmin(userId) {
    const role = await getUserRole(userId);
    return role === 'admin';
}

/**
 * Check if user is counselor
 */
async function isCounselor(userId) {
    const role = await getUserRole(userId);
    return role === 'counselor';
}

/**
 * Check if user can access another user's data
 */
async function canAccessUserData(requestingUserId, targetUserId) {
    // Users can always access their own data
    if (requestingUserId === targetUserId) {
        return true;
    }

    // Check if requesting user is admin or counselor
    const role = await getUserRole(requestingUserId);
    return role === 'admin' || role === 'counselor';
}

module.exports = {
    getUserRole,
    requireRole,
    requireAdmin,
    requireCounselorOrAdmin,
    isAdmin,
    isCounselor,
    canAccessUserData
};
