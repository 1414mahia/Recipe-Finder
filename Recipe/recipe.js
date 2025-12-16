document.addEventListener("DOMContentLoaded", () => {
    const mealId = localStorage.getItem("selectedMealId");
    if (!mealId) {
        alert("No recipe selected");
        window.location.href = "index.html"; // Redirect to home if no recipe selected
        return;
    }

    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
        .then(res => res.json())
        .then(data => renderRecipe(data.meals[0]))
        .catch(() => alert("Failed to load recipe"));

    function renderRecipe(meal) {
        document.getElementById("loading").style.display = "none";
        const container = document.getElementById("recipe-container");
        container.style.display = "block";

        container.innerHTML = `
<div class="row g-4">

<!-- MAIN RECIPE -->
<div class="col-lg-8">
<div class="card-box">
    <div class="recipe-image">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
    </div>
    <div class="p-4">
        <h3 class="mb-2">${meal.strMeal}</h3>
        <div class="text-muted mb-3">
            <i class="bi bi-bookmark"></i> ${meal.strCategory} • <i class="bi bi-globe"></i> ${meal.strArea}
        </div>

        <!-- TAGS -->
        <div class="mb-4">
            <h6 class="mb-2"><i class="bi bi-tags"></i> Tags:</h6>
            <div class="d-flex flex-wrap gap-2">
                ${
                    meal.strTags
                    ? meal.strTags.split(',').map(tag =>
                        `<span class="tag"><i class="bi bi-tag"></i> ${tag.trim()}</span>`
                      ).join('')
                    : `<span class="text-muted">No tags available</span>`
                }
            </div>
        </div>
        
        <!-- MEAL DESCRIPTION -->
        <div class="border-top pt-3">
            <h6><i class="bi bi-info-circle"></i> About this dish:</h6>
            <p class="mb-0 mt-2">A delicious ${meal.strArea} ${meal.strCategory.toLowerCase()} that's perfect for any occasion. Follow the step-by-step instructions below to create this amazing meal.</p>
        </div>
    </div>
</div>
</div>

<!-- VIDEO -->
<div class="col-lg-4">
<div class="card-box bg-dark text-white p-3">
    <h5><i class="bi bi-camera-video"></i> Video Tutorial</h5>
    ${
        meal.strYoutube
        ? `<div class="video-wrapper mt-3">
            <iframe src="https://www.youtube.com/embed/${ytId(meal.strYoutube)}"
            allowfullscreen></iframe>
           </div>
           <div class="mt-3 text-center">
                <a href="${meal.strYoutube}" target="_blank" class="btn btn-outline-light btn-sm">
                    <i class="bi bi-youtube"></i> Watch on YouTube
                </a>
           </div>`
        : `<div class="text-center py-4">
                <i class="bi bi-camera-video-off display-4"></i>
                <p class="mt-2">No video tutorial available</p>
           </div>`
    }
</div>
</div>

<!-- INGREDIENTS -->
<div class="col-lg-6">
<div class="card-box p-4">
    <h5><i class="bi bi-basket"></i> Ingredients</h5>
    <p class="text-muted small mb-3">All ingredients needed for this recipe:</p>
    <div class="scroll mt-2" style="max-height:300px">
        ${ingredients(meal)}
    </div>
</div>
</div>

<!-- INSTRUCTIONS -->
<div class="col-lg-6">
<div class="card-box p-4">
    <h5><i class="bi bi-list-check"></i> Instructions</h5>
    <p class="text-muted small mb-3">Follow these steps carefully:</p>
    <div class="scroll mt-2" style="max-height:300px">
        ${steps(meal.strInstructions)}
    </div>
</div>
</div>

<!-- TIPS -->
<div class="col-lg-12">
<div class="card-box p-4">
    <h5><i class="bi bi-lightbulb"></i> Cooking Tips & Notes</h5>
    <div class="row mt-3">
        <div class="col-md-6">
            <div class="alert alert-info">
                <h6><i class="bi bi-clock"></i> Preparation Tips:</h6>
                <ul class="mb-0">
                    <li>Prep all ingredients before starting</li>
                    <li>Read through all steps first</li>
                    <li>Have necessary tools ready</li>
                </ul>
            </div>
        </div>
        <div class="col-md-6">
            <div class="alert alert-warning">
                <h6><i class="bi bi-exclamation-triangle"></i> Important Notes:</h6>
                <ul class="mb-0">
                    <li>Taste and adjust seasoning as needed</li>
                    <li>Cook on medium heat unless specified</li>
                    <li>Let dish rest before serving</li>
                </ul>
            </div>
        </div>
    </div>
</div>
</div>

</div>`;
    }

    function ingredients(meal) {
        let html = "";
        for(let i = 1; i <= 20; i++) {
            if(meal[`strIngredient${i}`] && meal[`strIngredient${i}`].trim()) {
                html += `
<div class="ingredient mb-2">
    <span><i class="bi bi-check-circle text-primary me-2"></i> ${meal[`strIngredient${i}`]}</span>
    <span class="badge bg-primary rounded-pill">${meal[`strMeasure${i}`] || "As needed"}</span>
</div>`;
            }
        }
        return html || `<div class="text-center text-muted py-3">No ingredients listed</div>`;
    }

    function steps(text) {
        if (!text || text.trim() === "") {
            return `<div class="text-center text-muted py-3">No instructions available</div>`;
        }
        
        // Split by numbered steps, periods, or new lines
        const stepsArray = text
            .split(/\d+\.|\r?\n/)
            .filter(step => step.trim() && step.trim().length > 5);
        
        if (stepsArray.length === 0) {
            // If no clear steps found, just show the text as one step
            return `
<div class="mb-3">
    <div class="d-flex align-items-start">
        <span class="step">1</span>
        <div>${text.trim()}</div>
    </div>
</div>`;
        }
        
        return stepsArray.map((step, i) => `
<div class="mb-3">
    <div class="d-flex align-items-start">
        <span class="step">${i + 1}</span>
        <div><strong>Step ${i + 1}:</strong> ${step.trim().replace(/^[\.\s]+/, '')}</div>
    </div>
</div>`).join("");
    }

    function ytId(url) {
        if (!url) return "";
        const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
        return match ? match[1] : url.split("v=")[1]?.split("&")[0] || "";
    }
});