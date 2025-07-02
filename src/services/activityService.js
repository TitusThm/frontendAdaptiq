const API_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export const createActivity = async (activityData) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
        throw new Error('No authentication token found');
    }

    const enrichedActivityData = {
        ...activityData,
        dataSource: 'MANUALLY',
        lastUpdate: new Date().toISOString(),
    };

    const response = await fetch(`${API_URL}/api/activities`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(enrichedActivityData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw {
            message: data.message || 'Failed to create activity',
            code: data.code || 'ACTIVITY_CREATION_ERROR'
        };
    }

    return data;
};

export const getUserActivities = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/api/activities`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw {
            message: data.message || 'Failed to fetch activities',
            code: data.code || 'ACTIVITY_FETCH_ERROR'
        };
    }

    return data;
};

export const deleteActivity = async (activityId) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
        throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_URL}/api/activities/${activityId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const data = await response.json();
        throw {
            message: data.message || 'Failed to delete activity',
            code: data.code || 'ACTIVITY_DELETE_ERROR'
        };
    }

    return true;
};

export const updateActivity = async (activityId, activityData) => {
    const token = localStorage.getItem('authToken');
    if (!token) {
        throw new Error('No authentication token found');
    }

    const enrichedActivityData = {
        ...activityData,
        dataSource: 'MANUALLY',
        lastUpdate: new Date().toISOString(),
    };

    const response = await fetch(`${API_URL}/api/activities/${activityId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(enrichedActivityData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw {
            message: data.message || 'Failed to update activity',
            code: data.code || 'ACTIVITY_UPDATE_ERROR'
        };
    }

    return data;
}; 