// Simulated API service for the Generic Table component
const API_BASE_URL = "https://jsonplaceholder.typicode.com";

// Simulated delay to mimic network requests
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Transform user data to match our table structure
const transformUserData = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  username: user.username,
  joinDate: new Date(2020 + user.id, user.id % 12, (user.id % 28) + 1)
    .toISOString()
    .split("T")[0],
  status:
    user.id % 3 === 0 ? "active" : user.id % 3 === 1 ? "pending" : "inactive",
  department: ["Engineering", "Marketing", "Sales", "HR", "Finance"][
    user.id % 5
  ],
  phone: user.phone,
  website: user.website,
  company: user.company.name,
});

// Fetch users with pagination, filtering, and sorting
export const fetchUsers = async (params = {}) => {
  await delay(500); // Simulate network delay

  try {
    // Fetch all users from JSONPlaceholder
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    let users = await response.json();

    // Transform the data
    users = users.map(transformUserData);

    // Apply filters if provided
    if (params.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value) {
          users = users.filter((user) =>
            String(user[key])
              .toLowerCase()
              .includes(String(value).toLowerCase())
          );
        }
      });
    }

    // Apply sorting if provided
    if (params.sortField) {
      users.sort((a, b) => {
        const aValue = a[params.sortField];
        const bValue = b[params.sortField];

        if (params.sortOrder > 0) {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    // Apply pagination
    const page = params.page || 1;
    const size = params.rows || 10;
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedUsers = users.slice(startIndex, endIndex);

    return {
      data: paginatedUsers,
      totalRecords: users.length,
      page,
      totalPages: Math.ceil(users.length / size),
    };
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Update a user
export const updateUser = async (userId, userData) => {
  await delay(300); // Simulate network delay

  try {
    // In a real application, this would be a PUT request
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to update user");
    }

    const updatedUser = await response.json();
    return transformUserData(updatedUser);
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Delete a user
export const deleteUser = async (userId) => {
  await delay(300); // Simulate network delay

  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete user");
    }

    return { success: true };
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Create a new user
export const createUser = async (userData) => {
  await delay(300); // Simulate network delay

  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }

    const newUser = await response.json();
    return transformUserData(newUser);
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};
