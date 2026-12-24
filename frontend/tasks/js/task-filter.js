
// =============================================
// TASK FILTER FUNCTIONALITY
// =============================================

function initializeTaskFilters() {

    const filterButtons =
        document.querySelectorAll(".task-filter");

    const priorityFilter =
        document.getElementById("task-priority-filter");

    if (!filterButtons.length) {
        console.error("Task filter buttons not found!");
        return;
    }

    // DEFAULT FILTER VALUES
    let selectedStatus = "all";

    let selectedPriority = "all";


    // =============================================
    // APPLY FILTERS
    // =============================================

    function applyFilters() {

        const filteredTasks = tasks.filter(task => {

            // STATUS FILTER
            const statusMatch =
                selectedStatus === "all" ||
                task.status === selectedStatus;

            // PRIORITY FILTER
            const priorityMatch =
                selectedPriority === "all" ||
                task.priority === selectedPriority;

            return statusMatch && priorityMatch;

        });

        // DISPLAY FILTERED TASKS
        renderTasks(filteredTasks);

    }


    // =============================================
    // STATUS FILTER BUTTONS
    // =============================================

    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            // REMOVE ACTIVE CLASS
            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            // ADD ACTIVE CLASS TO SELECTED BUTTON
            this.classList.add("active");

            // UPDATE SELECTED STATUS
            selectedStatus = this.dataset.filter;

            // APPLY FILTERS
            applyFilters();

        });

    });


    // =============================================
    // PRIORITY FILTER
    // =============================================

    if (priorityFilter) {

        priorityFilter.addEventListener("change", function () {

            selectedPriority = this.value;

            applyFilters();

        });

    }


    // =============================================
    // RESET FILTERS WHEN PAGE OPENS
    // =============================================

    if (priorityFilter) {
        priorityFilter.value = "all";
    }

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );

    });

    selectedStatus = "all";
    selectedPriority = "all";

    console.log("Task filters initialized successfully!");

}
