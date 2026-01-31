/**
 * Onboarding API Service
 * 
 * Handles all onboarding-related API calls.
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Check if a user exists
 * @param {string} userId - User ID to check
 * @returns {Promise<{exists: boolean, data?: object}>}
 */
export const checkUserExists = async (userId) => {
    try {
        const response = await fetch(`${API_URL}/api/onboarding/${userId}`);
        const data = await response.json();

        if (response.status === 404) {
            return { exists: false };
        }

        if (!response.ok) {
            throw new Error(data.error || 'Failed to check user');
        }

        return {
            exists: data.exists,
            data: data.data
        };
    } catch (error) {
        console.error('Error checking user:', error);
        throw error;
    }
};

/**
 * Create a new user with trusted contacts
 * @param {object} userData - User data including userId and trustedContacts
 * @returns {Promise<object>}
 */
export const createUser = async (userData) => {
    try {
        const response = await fetch(`${API_URL}/api/onboarding`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to create user');
        }

        return data;
    } catch (error) {
        console.error('Error creating user:', error);
        throw error;
    }
};

/**
 * Update trusted contacts for a user
 * @param {string} userId - User ID
 * @param {object} trustedContacts - Updated trusted contacts
 * @returns {Promise<object>}
 */
export const updateContacts = async (userId, trustedContacts) => {
    try {
        const response = await fetch(`${API_URL}/api/onboarding/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ trustedContacts }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to update contacts');
        }

        return data;
    } catch (error) {
        console.error('Error updating contacts:', error);
        throw error;
    }
};
