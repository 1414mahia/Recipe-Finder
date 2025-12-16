document.addEventListener('DOMContentLoaded', function() {
    const searchButton = document.getElementById("button");
    const searchInput = document.getElementById("inputName");
    
    if (searchButton) {
        searchButton.addEventListener('click', searchMeals);
        
        searchInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                searchMeals();
            }
        });
    }
});

function searchMeals() {
    let inputValue = document.getElementById('inputName').value.trim();
    let details = document.getElementById("details");
    
    details.innerHTML = "";
    document.getElementById("items").innerHTML = "";
    
    if (!inputValue) {
        document.getElementById("msg").style.display = "block";
        document.getElementById("msg").innerHTML = "<h3>Please enter a meal name to search</h3>";
        return;
    }
    
    const items = document.getElementById("items");
    items.innerHTML = '<div class="text-center w-100"><div class="spinner-border text-light" role="status"><span class="visually-hidden">Loading...</span></div></div>';
    
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${inputValue}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            const items = document.getElementById("items");
            items.innerHTML = "";
            
            if(data.meals == null){
                document.getElementById("msg").style.display = "block";
                document.getElementById("msg").innerHTML = "<h3>No meals found. Please try a different search term.</h3>";
            } else {
                document.getElementById("msg").style.display = "none";
                data.meals.forEach(meal => {
                    const itemDiv = document.createElement("div");
                    itemDiv.className = "m-2 singleItem";
                    
                    // Navigate to recipe page when clicked
                    itemDiv.addEventListener('click', () => {
                        navigateToRecipe(meal.idMeal);
                    });
                    
                    const itemInfo = `
                    <div class="card" style="width: 12rem;">
                        <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}">
                        <div class="card-body text-center">
                            <h5 class="card-text">${meal.strMeal}</h5>
                            <p class="text-muted small mb-0">${meal.strCategory}</p>
                        </div>
                    </div>
                    `;
                    itemDiv.innerHTML = itemInfo;
                    items.appendChild(itemDiv);
                });
            }
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            document.getElementById("msg").style.display = "block";
            document.getElementById("msg").innerHTML = "<h3>Error fetching data. Please check your connection and try again.</h3>";
            items.innerHTML = "";
        });
}

function navigateToRecipe(mealId) {
    // Store the meal ID in localStorage to pass to the recipe page
    localStorage.setItem('selectedMealId', mealId);
    
    // Navigate to the recipe page
    window.location.href = 'recipe.html';
}

// Add this helper function if you still want the details function for any reason
function showDetailsInPlace(id) {
    // This is kept for backward compatibility, but now we navigate to recipe.html
    navigateToRecipe(id);
}