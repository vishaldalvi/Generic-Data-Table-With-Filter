// Mock server for development - replace with real API in production
export const mockData = {
  data: [
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      joinDate: "2023-01-15",
      status: "active",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      joinDate: "2023-02-20",
      status: "inactive",
    },
    {
      id: 3,
      name: "Bob Johnson",
      email: "bob@example.com",
      joinDate: "2023-03-10",
      status: "active",
    },
    // Add more mock data as needed
  ],
  totalRecords: 3,
};

// Simulate API delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockFetchData = async (params) => {
  await delay(500); // Simulate network delay

  let filteredData = [...mockData.data];

  // Apply filters
  if (params.filters) {
    Object.entries(params.filters).forEach(([key, value]) => {
      if (value) {
        filteredData = filteredData.filter((item) =>
          String(item[key]).toLowerCase().includes(String(value).toLowerCase())
        );
      }
    });
  }

  // Apply sorting
  if (params.sortField) {
    filteredData.sort((a, b) => {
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
  const start = params.first;
  const end = start + params.rows;
  const paginatedData = filteredData.slice(start, end);

  return {
    data: paginatedData,
    totalRecords: filteredData.length,
  };
};
