
// =============================================
// CURRENTLY EDITING TASK ID
// =============================================

let editingTaskId = null;


// =============================================
// INITIALIZE TASK CREATION
// =============================================

function initializeTaskCreate() {

    const addButton = document.getElementById("add-task-button");
    const modal = document.getElementById("task-modal-overlay");
    const closeButton = document.getElementById("close-task-modal");
    const cancelButton = document.getElementById("cancel-task-button");
    const taskForm = document.getElementById("task-form");

    if (!addButton || !modal || !taskForm) {
        console.error("Task creation elements not found!");
        return;
    }

    const dueDateInput = document.getElementById("task-due-date");
    const modalTitle = document.getElementById("task-modal-title");
    const saveButtonText = document.getElementById("save-task-button-text");
    const saveButton = document.getElementById("save-task-button");

    const titleInput = document.getElementById("task-title");
    const descriptionInput = document.getElementById("task-description");
    const subjectInput = document.getElementById("task-subject");
    const priorityInput = document.getElementById("task-priority");
    const statusInput = document.getElementById("task-status");

    if (
        !dueDateInput ||
        !modalTitle ||
        !saveButtonText ||
        !titleInput ||
        !descriptionInput ||
        !subjectInput ||
        !priorityInput ||
        !statusInput
    ) {
        console.error("Task form fields not found!");
        return;
    }


    // =============================================
    // GET TODAY'S DATE
    // =============================================

    function getTodayDate() {

        const today = new Date();

        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

    }


    // =============================================
    // CLOSE MODAL
    // =============================================

    function closeModal() {

        modal.classList.remove("active");

        taskForm.reset();

        editingTaskId = null;

        modalTitle.textContent = "Add New Task";

        saveButtonText.textContent = "Add Task";

        dueDateInput.min = getTodayDate();

        if (saveButton) {
            saveButton.disabled = false;
        }

    }


    // =============================================
    // OPEN ADD TASK MODAL
    // =============================================

    addButton.addEventListener("click", function () {

        taskForm.reset();

        editingTaskId = null;

        modalTitle.textContent = "Add New Task";

        saveButtonText.textContent = "Add Task";

        dueDateInput.min = getTodayDate();

        modal.classList.add("active");

    });


    // =============================================
    // CLOSE BUTTONS
    // =============================================

    if (closeButton) {
        closeButton.addEventListener("click", closeModal);
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {

        if (event.target === modal) {
            closeModal();
        }

    });


    // =============================================
    // SAVE TASK - ADD AND UPDATE
    // =============================================

    taskForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // PREVENT DUPLICATE SUBMISSIONS
        if (saveButton && saveButton.disabled) {
            return;
        }

        const title = titleInput.value.trim();

        const description = descriptionInput.value.trim();

        const subject = subjectInput.value.trim();

        const dueDate = dueDateInput.value;

        const priority = priorityInput.value;

        const status = statusInput.value;


        // =============================================
        // VALIDATION
        // =============================================

        if (!title || !subject || !dueDate) {

            showToast(
                "Please fill in all required fields.",
                "warning"
            );

            return;

        }


        // PREVENT PAST DUE DATES FOR NEW TASKS

        if (editingTaskId === null && dueDate < getTodayDate()) {

            showToast(
                "Due date cannot be in the past.",
                "warning"
            );

            return;

        }


        if (!priority || !status) {

            showToast(
                "Please select priority and status.",
                "warning"
            );

            return;

        }


        // =============================================
        // GET LOGGED-IN USER
        // =============================================

        let loggedInUser;

        try {

            loggedInUser = JSON.parse(
                sessionStorage.getItem("loggedInUser") || "null"
            );

        } catch (error) {

            console.error("Invalid login session:", error);

            showToast(
                "Your login session is invalid. Please log in again.",
                "error"
            );

            return;

        }

        if (!loggedInUser || !loggedInUser.userId) {

            showToast(
                "Please log in before saving a task.",
                "error"
            );

            return;

        }


        // =============================================
        // PREPARE TASK DATA
        // =============================================

        const taskDetails = {

            title: title,

            description: description,

            subject: subject,

            dueDate: dueDate,

            priority: priority.toUpperCase(),

            status: status.toUpperCase().replace(/-/g, "_")

        };


        try {

            // DISABLE SAVE BUTTON

            if (saveButton) {
                saveButton.disabled = true;
            }


            // =============================================
            // UPDATE EXISTING TASK
            // =============================================

            if (editingTaskId !== null) {

                const taskIndex = tasks.findIndex(
                    task => task.id === editingTaskId
                );

                if (taskIndex === -1) {

                    showToast("Task not found!", "error");

                    return;

                }


                // UPDATE BACKEND

                await updateTaskAPI(
                    editingTaskId,
                    loggedInUser.userId,
                    taskDetails
                );


                // UPDATE FRONTEND ARRAY AFTER API SUCCESS

                Object.assign(tasks[taskIndex], {

                    ...taskDetails,

                    priority: priority.toLowerCase(),

                    status: status.toLowerCase().replace(/-/g, "-")

                });


                showToast(
                    "Task updated successfully!",
                    "success"
                );

            }


            // =============================================
            // ADD NEW TASK
            // =============================================

            else {

                const response = await createTaskAPI(
                    loggedInUser.userId,
                    taskDetails
                );

                if (!response || response.taskId == null) {
                    throw new Error("Invalid response received while creating task.");
                }


                // CREATE FRONTEND TASK OBJECT

                const newTask = {

                    id: response.taskId,

                    title: response.title || title,

                    description: response.description || description,

                    subject: response.subject || subject,

                    dueDate: response.dueDate || dueDate,

                    priority: String(
                        response.priority || priority
                    ).toLowerCase(),

                    status: String(
                        response.status || status
                    )
                    .toLowerCase()
                    .replace(/_/g, "-")

                };


                // ADD TO GLOBAL TASK ARRAY

                tasks.push(newTask);


                showToast(
                    "Task added successfully!",
                    "success"
                );

            }


            // =============================================
            // REFRESH TASK LIST
            // =============================================

            renderTasks(tasks);


            // =============================================
            // REFRESH TASK SUMMARY
            // =============================================

            updateTaskSummary(tasks);


            // =============================================
            // CLOSE MODAL
            // =============================================

            closeModal();

            console.log("Tasks:", tasks);

        }

        catch (error) {

            console.error("Error saving task:", error);

            showToast(
                "Unable to save task: " + error.message,
                "error"
            );

        }

        finally {

            if (saveButton) {
                saveButton.disabled = false;
            }

        }

    });


    console.log("Task creation initialized successfully!");

}
