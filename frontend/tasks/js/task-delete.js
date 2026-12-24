
// =============================================
// CUSTOM DELETE CONFIRMATION MODAL
// =============================================

function confirmTaskDelete(taskTitle) {

    return new Promise(resolve => {

        // REMOVE EXISTING CONFIRMATION MODAL
        document.getElementById("delete-confirm-overlay")?.remove();

        // CREATE OVERLAY
        const overlay = document.createElement("div");

        overlay.id = "delete-confirm-overlay";
        overlay.className = "delete-confirm-overlay";

        // CREATE MODAL
        const modal = document.createElement("div");

        modal.className = "delete-confirm-modal";

        // CREATE MODAL CONTENT
        modal.innerHTML = `
            <div class="delete-confirm-icon">
                <i class="bi bi-trash3"></i>
            </div>

            <h3>Delete Task?</h3>

            <p>
                Are you sure you want to delete this task?
                This action cannot be undone.
            </p>

            <div class="delete-confirm-task"></div>

            <div class="delete-confirm-actions">

                <button
                    type="button"
                    class="delete-cancel-button">
                    Cancel
                </button>

                <button
                    type="button"
                    class="delete-confirm-button">
                    <i class="bi bi-trash3"></i>
                    Delete Task
                </button>

            </div>
        `;

        // DISPLAY TASK TITLE SAFELY
        modal.querySelector(".delete-confirm-task").textContent =
            taskTitle;

        // ADD MODAL TO OVERLAY
        overlay.appendChild(modal);

        // ADD OVERLAY TO PAGE
        document.body.appendChild(overlay);


        // =============================================
        // SHOW MODAL
        // =============================================

        requestAnimationFrame(() => {
            overlay.classList.add("active");
        });


        // =============================================
        // CLOSE MODAL
        // =============================================

        let isClosed = false;

        function closeModal(result) {

            if (isClosed) return;

            isClosed = true;

            document.removeEventListener(
                "keydown",
                handleEscape
            );

            overlay.classList.remove("active");

            setTimeout(() => {

                overlay.remove();

                resolve(result);

            }, 200);

        }


        // =============================================
        // CANCEL BUTTON
        // =============================================

        modal.querySelector(".delete-cancel-button")
            .addEventListener("click", function () {

                closeModal(false);

            });


        // =============================================
        // DELETE CONFIRMATION BUTTON
        // =============================================

        modal.querySelector(".delete-confirm-button")
            .addEventListener("click", function () {

                closeModal(true);

            });


        // =============================================
        // CLOSE WHEN CLICKING OUTSIDE
        // =============================================

        overlay.addEventListener("click", function (event) {

            if (event.target === overlay) {

                closeModal(false);

            }

        });


        // =============================================
        // CLOSE USING ESCAPE KEY
        // =============================================

        function handleEscape(event) {

            if (event.key === "Escape") {

                closeModal(false);

            }

        }

        document.addEventListener("keydown", handleEscape);

    });

}


// =============================================
// INITIALIZE TASK DELETE
// =============================================

function initializeTaskDelete() {

    const tasksContainer =
        document.getElementById("tasks-list-container");

    if (!tasksContainer) {

        console.error("Task delete elements not found!");

        return;

    }


    // =============================================
    // LISTEN FOR DELETE BUTTON CLICKS
    // =============================================

    tasksContainer.addEventListener("click", async function (event) {

        const deleteButton =
            event.target.closest('[data-action="delete"]');

        if (!deleteButton) {
            return;
        }


        // GET SELECTED TASK ID
        const taskId = Number(deleteButton.dataset.id);


        // FIND SELECTED TASK
        const selectedTask = tasks.find(
            task => task.id === taskId
        );

        if (!selectedTask) {

            showToast(
                "Task not found!",
                "error"
            );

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
                "Please log in before deleting a task.",
                "error"
            );

            return;

        }


        // =============================================
        // SHOW CUSTOM CONFIRMATION MODAL
        // =============================================

        const confirmDelete = await confirmTaskDelete(
            selectedTask.title
        );

        if (!confirmDelete) {

            console.log("Task deletion cancelled.");

            return;

        }


        try {

            // DISABLE DELETE BUTTON
            deleteButton.disabled = true;


            // =============================================
            // DELETE TASK FROM BACKEND
            // =============================================

            await deleteTaskAPI(
                taskId,
                loggedInUser.userId
            );


            // =============================================
            // REMOVE TASK FROM FRONTEND ARRAY
            // =============================================

            const taskIndex = tasks.findIndex(
                task => task.id === taskId
            );

            if (taskIndex !== -1) {

                tasks.splice(taskIndex, 1);

            }


            // =============================================
            // REFRESH TASK LIST
            // =============================================

            renderTasks(tasks);


            // =============================================
            // UPDATE TASK SUMMARY
            // =============================================

            updateTaskSummary(tasks);


            // =============================================
            // SUCCESS TOAST
            // =============================================

            showToast(
                "Task deleted successfully!",
                "success"
            );

            console.log("Deleted task:", selectedTask);

        }

        catch (error) {

            console.error("Error deleting task:", error);

            showToast(
                "Unable to delete task: " + error.message,
                "error"
            );

            deleteButton.disabled = false;

        }

    });


    console.log("Task delete initialized successfully!");

}
