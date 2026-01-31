/**
 * MongoDB Schema for User Onboarding
 * 
 * Stores minimal user information for preventive alert system.
 * Privacy-first: Only userId and trusted contact names/roles.
 * 
 * NO personal data, phone numbers, emails, or sensitive information.
 */

const mongoose = require('mongoose');

/**
 * Trusted Contact Sub-Schema
 * Stores name and role of a trusted contact
 */
const trustedContactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    role: {
        type: String,
        required: true,
        enum: ['friend', 'family', 'mentor'],
        lowercase: true
    }
}, { _id: false }); // Don't create separate _id for sub-documents

/**
 * User Schema
 * 
 * Stores user onboarding information with trusted contacts.
 */
const userSchema = new mongoose.Schema({
    // User identifier (unique, no authentication)
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
        trim: true,
        minlength: 3,
        maxlength: 50,
        validate: {
            validator: function (v) {
                // Allow alphanumeric, underscores, and hyphens only
                return /^[a-zA-Z0-9_-]+$/.test(v);
            },
            message: 'userId can only contain letters, numbers, underscores, and hyphens'
        }
    },

    // Trusted contacts for preventive alerts
    trustedContacts: {
        // Required: One trusted friend
        friend: {
            type: trustedContactSchema,
            required: true
        },

        // Required: One family member
        family: {
            type: trustedContactSchema,
            required: true
        },

        // Optional: Mentor or counselor
        mentor: {
            type: trustedContactSchema,
            required: false
        }
    },

    // User role for RBAC
    role: {
        type: String,
        enum: ['student', 'counselor', 'admin'],
        default: 'student',
        lowercase: true
    },

    // Notification preferences
    notificationPreferences: {
        smsEnabled: {
            type: Boolean,
            default: true
        },
        emailEnabled: {
            type: Boolean,
            default: true
        },
        pushEnabled: {
            type: Boolean,
            default: false
        }
    },

    // Onboarding completion status
    onboardingCompleted: {
        type: Boolean,
        default: true
    },

    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true
    },

    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true, // Automatically manage createdAt and updatedAt
    collection: 'users'
});

/**
 * Indexes for Optimized Queries
 */
// userId is already indexed (unique: true creates index)

/**
 * Instance Methods
 */

// Get all trusted contacts as an array
userSchema.methods.getTrustedContactsList = function () {
    const contacts = [];

    if (this.trustedContacts.friend) {
        contacts.push({
            ...this.trustedContacts.friend.toObject(),
            type: 'friend'
        });
    }

    if (this.trustedContacts.family) {
        contacts.push({
            ...this.trustedContacts.family.toObject(),
            type: 'family'
        });
    }

    if (this.trustedContacts.mentor) {
        contacts.push({
            ...this.trustedContacts.mentor.toObject(),
            type: 'mentor'
        });
    }

    return contacts;
};

// Check if user has completed onboarding
userSchema.methods.hasCompletedOnboarding = function () {
    return this.onboardingCompleted &&
        this.trustedContacts.friend &&
        this.trustedContacts.family;
};

/**
 * Static Methods
 */

// Check if userId exists
userSchema.statics.userExists = async function (userId) {
    const user = await this.findOne({ userId }).lean();
    return !!user;
};

// Get user by userId
userSchema.statics.getUserByUserId = function (userId) {
    return this.findOne({ userId }).lean();
};

// Create new user with validation
userSchema.statics.createUser = async function (userData) {
    const { userId, trustedContacts } = userData;

    // Check if user already exists
    const exists = await this.userExists(userId);
    if (exists) {
        throw new Error('User with this userId already exists');
    }

    // Validate required contacts
    if (!trustedContacts.friend || !trustedContacts.friend.name) {
        throw new Error('Friend contact is required');
    }

    if (!trustedContacts.family || !trustedContacts.family.name) {
        throw new Error('Family contact is required');
    }

    // Create user
    const user = new this({
        userId,
        trustedContacts: {
            friend: {
                name: trustedContacts.friend.name,
                role: 'friend'
            },
            family: {
                name: trustedContacts.family.name,
                role: 'family'
            },
            mentor: trustedContacts.mentor && trustedContacts.mentor.name ? {
                name: trustedContacts.mentor.name,
                role: 'mentor'
            } : undefined
        },
        onboardingCompleted: true
    });

    return await user.save();
};

// Update trusted contacts
userSchema.statics.updateContacts = async function (userId, trustedContacts) {
    const updateData = {
        updatedAt: new Date()
    };

    if (trustedContacts.friend && trustedContacts.friend.name) {
        updateData['trustedContacts.friend'] = {
            name: trustedContacts.friend.name,
            role: 'friend'
        };
    }

    if (trustedContacts.family && trustedContacts.family.name) {
        updateData['trustedContacts.family'] = {
            name: trustedContacts.family.name,
            role: 'family'
        };
    }

    if (trustedContacts.mentor) {
        if (trustedContacts.mentor.name) {
            updateData['trustedContacts.mentor'] = {
                name: trustedContacts.mentor.name,
                role: 'mentor'
            };
        } else {
            // Remove mentor if name is empty
            updateData['trustedContacts.mentor'] = undefined;
        }
    }

    return await this.findOneAndUpdate(
        { userId },
        updateData,
        { new: true, runValidators: true }
    );
};

/**
 * Pre-save Hook
 * Update the updatedAt timestamp
 */
userSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

/**
 * Virtual Properties
 */

// Get total number of trusted contacts
userSchema.virtual('totalContacts').get(function () {
    let count = 0;
    if (this.trustedContacts.friend) count++;
    if (this.trustedContacts.family) count++;
    if (this.trustedContacts.mentor) count++;
    return count;
});

// Enable virtuals in JSON output
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

/**
 * Create and export the model
 */
const User = mongoose.model('User', userSchema);

module.exports = User;
