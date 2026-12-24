
// =============================================
// API CONFIGURATION
// =============================================

const API_BASE_URL = "http://localhost:8080/api";


// =============================================
// COMMON API REQUEST FUNCTION
// =============================================

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {

        headers: {
            "Content-Type": "application/json",
            ...options.headers
        },

        ...options

    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const errorMessage =
            typeof data === "string"
                ? data
                : data?.message || data?.detail || "Something went wrong";

        throw new Error(errorMessage);
    }

    return data;
}


// =============================================
// TASK APIs
// =============================================

// Get all tasks
async function getAllTasks(userId) {
    return apiRequest(`/tasks/user/${userId}`);
}

// Create task
async function createTaskAPI(userId, task) {
    return apiRequest(`/tasks/user/${userId}`, {
        method: "POST",
        body: JSON.stringify(task)
    });
}

// Update task
async function updateTaskAPI(taskId, userId, task) {
    return apiRequest(`/tasks/${taskId}/user/${userId}`, {
        method: "PUT",
        body: JSON.stringify(task)
    });
}

// Delete task
async function deleteTaskAPI(taskId, userId) {
    return apiRequest(`/tasks/${taskId}/user/${userId}`, {
        method: "DELETE"
    });
}

// Filter tasks by status
async function getTasksByStatusAPI(userId, status) {
    return apiRequest(`/tasks/user/${userId}/status/${encodeURIComponent(status)}`);
}
