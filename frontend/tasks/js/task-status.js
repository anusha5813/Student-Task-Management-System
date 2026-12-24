
// =============================================
// INITIALIZE TASK STATUS
// =============================================

function initializeTaskStatus() {

    const tasksContainer =
        document.getElementById("tasks-list-container");

    if (!tasksContainer) {
        console.error("Task status container not found!");
        return;
    }

    // LISTEN FOR STATUS BUTTON CLICKS
    tasksContainer.addEventListener("click", async function (event) {

        const statusButton =
            event.target.closest('[data-action="toggle-status"]');

        if (!statusButton) {
            return;
        }

        const taskId = Number(statusButton.dataset.id);


        // =============================================
        // FIND SELECTED TASK
        // =============================================

        const selectedTask = tasks.find(
            task => task.id === taskId
        );

        if (!selectedTask) {

            showToast("Task not found!", "error");

            return;
        }


        // =============================================
        // GET LOGGED-IN USER
        // =============================================

        const loggedInUser = JSON.parse(
            sessionStorage.getItem("loggedInUser") || "null"
        );

        if (!loggedInUser || !loggedInUser.userId) {

            showToast(
                "Please log in before changing task status.",
                "error"
            );

            return;
        }


        // =============================================
        // DETERMINE NEW STATUS
        // =============================================

        const newStatus =
            selectedTask.status === "completed"
                ? "pending"
                : "completed";


        // =============================================
        // PREPARE TASK DATA FOR BACKEND
        // =============================================

        const taskDetails = {

            title: selectedTask.title,

            description: selectedTask.description || "",

            subject: selectedTask.subject || "",

            dueDate: selectedTask.dueDate || null,

            priority: String(
                selectedTask.priority || "medium"
            ).toUpperCase(),

            status: newStatus.toUpperCase()

        };


        try {

            // PREVENT REPEATED CLICKS
            statusButton.disabled = true;


            // =============================================
            // UPDATE STATUS IN MYSQL
            // =============================================

            await updateTaskAPI(
                taskId,
                loggedInUser.userId,
                taskDetails
            );


            // =============================================
            // UPDATE FRONTEND AFTER BACKEND SUCCESS
            // =============================================

            selectedTask.status = newStatus;


            // =============================================
            // REFRESH TASK CARDS
            // =============================================

            renderTasks(tasks);


            // =============================================
            // REFRESH TASK SUMMARY
            // =============================================

            updateTaskSummary(tasks);


            // =============================================
            // SHOW SUCCESS TOAST
            // =============================================

            if (newStatus === "completed") {

                showToast(
                    "Task marked as completed!",
                    "success"
                );

            } else {

                showToast(
                    "Task moved back to pending!",
                    "info"
                );

            }


            console.log(
                "Task status updated:",
                selectedTask.title,
                selectedTask.status
            );

        }

        catch (error) {

            console.error("Error updating task status:", error);


            // SHOW ERROR TOAST
            showToast(
                "Unable to update task status: " + error.message,
                "error"
            );


            statusButton.disabled = false;

        }

    });

    console.log("Task status initialized successfully!");

}
