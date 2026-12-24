
// =============================================
// PROFILE INITIALIZATION
// =============================================

function initializeProfile() {

    console.log("Initializing Profile...");

    const profileForm = document.getElementById("profile-form");
    const editButton = document.getElementById("edit-profile-button");
    const cancelButton = document.getElementById("cancel-profile-button");
    const saveButton = document.getElementById("save-profile-button");
    const pictureInput = document.getElementById("profile-picture-input");

    if (!profileForm || !editButton || !cancelButton || !saveButton || !pictureInput) {
        console.error("Profile elements missing!", {
            profileForm,
            editButton,
            cancelButton,
            saveButton,
            pictureInput
        });
        return;
    }

    const fields = [
        document.getElementById("profile-name"),
        document.getElementById("profile-email"),
        document.getElementById("profile-phone"),
        document.getElementById("profile-course"),
        document.getElementById("profile-college"),
        document.getElementById("profile-year")
    ];

    let selectedImage = "";
    let savedProfile = null;

    // =============================================
    // ENABLE / DISABLE EDITING
    // =============================================

    function setEditingMode(isEditing) {

        fields.forEach(field => {
            if (field) field.disabled = !isEditing;
        });

        pictureInput.disabled = !isEditing;

        editButton.disabled = isEditing;
        cancelButton.disabled = !isEditing;
        saveButton.disabled = !isEditing;

        editButton.style.opacity = isEditing ? "0.5" : "1";

    }

    // =============================================
    // GET PROFILE DATA
    // =============================================

    function getProfileData() {

        return {
            name: document.getElementById("profile-name").value.trim(),
            email: document.getElementById("profile-email").value.trim(),
            phone: document.getElementById("profile-phone").value.trim(),
            course: document.getElementById("profile-course").value.trim(),
            college: document.getElementById("profile-college").value.trim(),
            year: document.getElementById("profile-year").value,
            image: selectedImage
        };

    }

    // =============================================
    // DISPLAY PROFILE IMAGE
    // =============================================

    function displayProfileImage(image) {

        const imageElement = document.getElementById("profile-image");
        const letterElement = document.getElementById("profile-avatar-letter");

        if (image) {
            imageElement.src = image;
            imageElement.hidden = false;
            letterElement.hidden = true;
        } else {
            imageElement.src = "";
            imageElement.hidden = true;
            letterElement.hidden = false;
        }

    }

    // =============================================
    // UPDATE PROFILE CARD
    // =============================================

    function updateProfileDisplay(profile) {

        document.getElementById("profile-display-name").textContent =
            profile.name || "Student Name";

        document.getElementById("profile-display-email").textContent =
            profile.email || "student@example.com";

        document.getElementById("profile-display-course").textContent =
            profile.course || "Student";

        document.getElementById("profile-display-college").textContent =
            profile.college || "Your College";

        document.getElementById("profile-avatar-letter").textContent =
            (profile.name || "S").charAt(0).toUpperCase();

        displayProfileImage(profile.image);

    }

    // =============================================
    // EDIT PROFILE BUTTON
    // =============================================

    editButton.addEventListener("click", function () {

        console.log("Edit Profile button clicked!");

        savedProfile = getProfileData();

        setEditingMode(true);

        console.log("Profile editing enabled!");

    });

    // =============================================
    // PROFILE IMAGE PREVIEW
    // =============================================

    pictureInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            this.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Please select an image smaller than 2 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            selectedImage = event.target.result;
            displayProfileImage(selectedImage);
        };

        reader.readAsDataURL(file);

    });

    // =============================================
    // SAVE PROFILE
    // =============================================

    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!profileForm.reportValidity()) return;

        const profile = getProfileData();

        updateProfileDisplay(profile);

        savedProfile = { ...profile };

        setEditingMode(false);

        pictureInput.value = "";

        alert("Profile updated successfully!");

    });

    // =============================================
    // CANCEL PROFILE
    // =============================================

    cancelButton.addEventListener("click", function () {

        if (!savedProfile) return;

        document.getElementById("profile-name").value = savedProfile.name;
        document.getElementById("profile-email").value = savedProfile.email;
        document.getElementById("profile-phone").value = savedProfile.phone;
        document.getElementById("profile-course").value = savedProfile.course;
        document.getElementById("profile-college").value = savedProfile.college;
        document.getElementById("profile-year").value = savedProfile.year;

        selectedImage = savedProfile.image;

        displayProfileImage(selectedImage);

        pictureInput.value = "";

        setEditingMode(false);

        console.log("Profile editing cancelled!");

    });

    // =============================================
    // INITIAL SETUP
    // =============================================

    updateProfileDisplay(getProfileData());

    setEditingMode(false);

    console.log("Profile initialized successfully!");

}
