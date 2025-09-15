import { useState, useCallback } from "react";
import GenericTable from "./components/GenericTable";
import { fetchUsers, updateUser, deleteUser, createUser } from "./services/api";

function App() {
  const sampleConfig = {
    title: "User Data",
    fields: [
      {
        key: "id",
        label: "ID",
        filterable: true,
        sortable: true,
        type: "text",
      },
      {
        key: "name",
        label: "Name",
        filterable: true,
        sortable: true,
        type: "text",
      },
      {
        key: "email",
        label: "Email",
        filterable: true,
        sortable: true,
        type: "text",
      },
      {
        key: "departments",
        label: "Departments",
        filterable: true,
        sortable: false,
        type: "multiselect",
        options: [
          { label: "Engineering", value: "engineering" },
          { label: "Marketing", value: "marketing" },
          { label: "Sales", value: "sales" },
        ],
      },
      {
        key: "status",
        label: "Status",
        filterable: true,
        sortable: true,
        type: "radio",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
          { label: "Pending", value: "pending" },
        ],
      },
      {
        key: "notifications",
        label: "Notifications",
        filterable: true,
        sortable: false,
        type: "checkbox",
        options: [
          { label: "Email", value: "email" },
          { label: "SMS", value: "sms" },
          { label: "Push", value: "push" },
        ],
      },
      {
        key: "description",
        label: "Description",
        filterable: true,
        sortable: false,
        type: "textarea",
      },
      {
        key: "joinDate",
        label: "Join Date",
        filterable: true,
        sortable: true,
        type: "date",
        calendar: {
          // selectionMode: "range",
          // showTime: true,
          // timeOnly: false,
          // showButtonBar: true,
          // minDate: new Date(2020, 0, 1),
          // maxDate: new Date(2030, 11, 31),
          dateFormat: "mm/dd/yy",
          // monthNavigator: true,
          // yearNavigator: true,
          // yearRange: "2020:2030",
          // hourFormat: 24,
        },
      },
    ],
  };

  const transformers = {
    joinDate: (value) => new Date(value).toLocaleDateString(),
    status: (value) => value.charAt(0).toUpperCase() + value.slice(1),
  };

  const handleFetchData = useCallback(async (params) => {
    try {
      // Convert params to the format expected by our API service
      const apiParams = {
        page: params.page + 1, // DataTable uses 0-based indexing, our API uses 1-based
        rows: params.rows,
        sortField: params.sortField,
        sortOrder: params.sortOrder,
        filters: params.filters,
      };

      return await fetchUsers(apiParams);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      return { data: [], totalRecords: 0 };
    }
  }, []);

  const handleSave = async (updatedRow) => {
    try {
      await updateUser(updatedRow.id, updatedRow);
      console.log("User updated successfully:", updatedRow);
    } catch (error) {
      console.error("Failed to update user:", error);
    }
  };

  const handleDelete = async (rowData) => {
    try {
      await deleteUser(rowData.id);
      console.log("User deleted successfully:", rowData);
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  const handleCreate = async (newRow) => {
    try {
      await createUser(newRow);
      console.log("User created successfully:", newRow);
    } catch (error) {
      console.error("Failed to create user:", error);
    }
  };

  return (
    <div className="App p-4">
      <GenericTable
        config={sampleConfig}
        onFetchData={handleFetchData}
        onSave={handleSave}
        onDelete={handleDelete}
        onCreate={handleCreate}
        transformers={transformers}
        title="User Management"
        enableExport={true}
        enableEditing={true}
        enableCreate={true}
        enableDelete={true}
      />
    </div>
  );
}

export default App;
