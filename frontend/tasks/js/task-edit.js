
// =============================================
// INITIALIZE TASK EDIT
// =============================================

function initializeTaskEdit() {

    const tasksContainer =
        document.getElementById("tasks-list-container");

    const modal =
        document.getElementById("task-modal-overlay");

    const taskForm =
        document.getElementById("task-form");

    if (!tasksContainer || !modal || !taskForm) {

        console.error("Task edit elements not found!");

        return;

    }


    // =============================================
    // GET FORM ELEMENTS
    // =============================================

    const modalTitle =
        document.getElementById("task-modal-title");

    const saveButtonText =
        document.getElementById("save-task-button-text");

    const titleInput =
        document.getElementById("task-title");

    const descriptionInput =
        document.getElementById("task-description");

    const subjectInput =
        document.getElementById("task-subject");

    const dueDateInput =
        document.getElementById("task-due-date");

    const priorityInput =
        document.getElementById("task-priority");

    const statusInput =
        document.getElementById("task-status");


    // CHECK REQUIRED FORM ELEMENTS
    if (
        !modalTitle ||
        !saveButtonText ||
        !titleInput ||
        !descriptionInput ||
        !subjectInput ||
        !dueDateInput ||
        !priorityInput ||
        !statusInput
    ) {

        console.error("Task edit form fields not found!");

        return;

    }


    // =============================================
    // LISTEN FOR EDIT BUTTON CLICKS
    // =============================================

    tasksContainer.addEventListener("click", function (event) {

        const editButton =
            event.target.closest('[data-action="edit"]');

        if (!editButton) {
            return;
        }


        // =============================================
        // GET SELECTED TASK ID
        // =============================================

        const taskId = Number(editButton.dataset.id);


        // =============================================
        // FIND SELECTED TASK
        // =============================================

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
        // SET EDITING MODE
        // =============================================

        editingTaskId = taskId;


        // =============================================
        // UPDATE MODAL HEADING AND BUTTON
        // =============================================

        modalTitle.textContent = "Edit Task";

        saveButtonText.textContent = "Update Task";


        // =============================================
        // FILL EXISTING TASK DETAILS
        // =============================================

        titleInput.value =
            selectedTask.title || "";

        descriptionInput.value =
            selectedTask.description || "";

        subjectInput.value =
            selectedTask.subject || "";

        dueDateInput.value =
            selectedTask.dueDate || "";


        // Allow editing tasks whose due dates are already past
        dueDateInput.removeAttribute("min");


        // SET PRIORITY
        priorityInput.value =
            selectedTask.priority || "medium";


        // SET STATUS
        statusInput.value =
            selectedTask.status || "pending";


        // =============================================
        // OPEN EDIT MODAL
        // =============================================

        modal.classList.add("active");


        console.log(
            "Editing task:",
            selectedTask.title
        );

    });


    console.log("Task edit initialized successfully!");

}
