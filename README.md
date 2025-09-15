# GenericTable Component Documentation

## Overview

The `GenericTable` component is a highly customizable and feature-rich data table implementation built with React and PrimeReact. It provides advanced functionality including data fetching, filtering, sorting, pagination, editing, exporting, and more.

## Props

### Required Props

| Prop          | Type     | Description                                                        |
| ------------- | -------- | ------------------------------------------------------------------ |
| `config`      | Object   | Configuration object defining table structure and field properties |
| `onFetchData` | Function | Async function to fetch data, receives lazyParams object           |

### Optional Props

| Prop            | Type     | Default      | Description                                         |
| --------------- | -------- | ------------ | --------------------------------------------------- |
| `onSave`        | Function | -            | Function called when saving edited row              |
| `onDelete`      | Function | -            | Function called when deleting a row                 |
| `onCreate`      | Function | -            | Function called when creating a new row             |
| `transformers`  | Object   | `{}`         | Object with field-specific transformation functions |
| `title`         | String   | "Data Table" | Title used for export file naming                   |
| `enableExport`  | Boolean  | `true`       | Enable/disable export functionality                 |
| `enableEditing` | Boolean  | `true`       | Enable/disable row editing                          |
| `enableDelete`  | Boolean  | `true`       | Enable/disable row deletion                         |
| `enableCreate`  | Boolean  | `true`       | Enable/disable row creation                         |

## Configuration Object (config)

The `config` object must have a `fields` array where each field object can have:

| Property     | Type    | Description                                                  |
| ------------ | ------- | ------------------------------------------------------------ |
| `key`        | String  | Unique identifier for the field                              |
| `label`      | String  | Display name for the column header                           |
| `type`       | String  | Field type (text, date, dropdown, etc.)                      |
| `filterable` | Boolean | Whether the field can be filtered                            |
| `sortable`   | Boolean | Whether the field can be sorted                              |
| `options`    | Array   | Options for dropdown, multiselect, radio, or checkbox fields |
| `readOnly`   | Boolean | Whether the field is read-only in forms                      |
| `calendar`   | Object  | Configuration for date fields (see below)                    |

### Date Field Calendar Configuration

For fields with `type: "date"`, you can provide a `calendar` configuration object with these properties:

| Property         | Type    | Default    | Description                                                |
| ---------------- | ------- | ---------- | ---------------------------------------------------------- |
| `selectionMode`  | String  | 'single'   | Date selection mode: 'single', 'multiple', or 'range'      |
| `showTime`       | Boolean | false      | Whether to show time selection                             |
| `timeOnly`       | Boolean | false      | Whether to show only time selection (no date)              |
| `showButtonBar`  | Boolean | false      | Whether to show today/clear buttons                        |
| `minDate`        | Date    | -          | Minimum selectable date                                    |
| `maxDate`        | Date    | -          | Maximum selectable date                                    |
| `dateFormat`     | String  | "mm/dd/yy" | Format for displayed date (e.g., "dd/mm/yy", "mm/dd/yyyy") |
| `monthNavigator` | Boolean | false      | Whether to show month dropdown                             |
| `yearNavigator`  | Boolean | false      | Whether to show year dropdown                              |
| `yearRange`      | String  | -          | Year range for navigator (e.g., "2020:2030")               |
| `hourFormat`     | Number  | 24         | Time format: 12 or 24 hour format                          |

## Field Types Supported

- `text` - Basic text input
- `date` - Date picker with advanced configuration options
- `dropdown` - Single selection dropdown
- `multiselect` - Multiple selection dropdown
- `checkbox` - Boolean checkbox
- `radio` - Radio button group
- `textarea` - Multi-line text input

## Features

### Data Management

- **Lazy Loading**: Efficient data fetching with pagination
- **Sorting**: Single-column sorting
- **Filtering**: Field-specific filtering with various input types
- **Global Search**: Search across all fields (commented out in current implementation)

### CRUD Operations

- **Create**: Add new records through a dialog form
- **Read**: Display data with configurable rendering
- **Update**: Edit records in a dialog form
- **Delete**: Remove records with confirmation dialog

### Export Functionality

- Export data to Excel format
- Automatic file naming based on table title

### UI Components

- Customizable toolbar with action buttons
- Responsive dialog forms for editing/creating
- Toast notifications for user feedback
- Loading indicators

### Enhanced Date/Time Selection

- Date range selection
- Time selection (12/24 hour format)
- Month and year pickers
- Date restrictions (min/max dates)
- Custom date formatting

## Usage Example

```jsx
const tableConfig = {
  fields: [
    { key: "id", label: "ID", type: "text", sortable: true },
    { key: "name", label: "Name", type: "text", filterable: true },
    {
      key: "status",
      label: "Status",
      type: "dropdown",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
    {
      key: "createdAt",
      label: "Created",
      type: "date",
      filterable: true,
      calendar: {
        selectionMode: "range",
        showTime: true,
        showButtonBar: true,
        dateFormat: "dd/mm/yy",
        hourFormat: 24,
      },
    },
  ],
};

const fetchData = async (lazyParams) => {
  // Your API call here
  return { data: [], totalRecords: 0 };
};

<GenericTable
  config={tableConfig}
  onFetchData={fetchData}
  onSave={handleSave}
  onDelete={handleDelete}
  onCreate={handleCreate}
  title="User Management"
/>;
```

## Calendar Configuration Examples

**Date Range Picker:**

```javascript
calendar: {
  selectionMode: 'range',
  showButtonBar: true,
  dateFormat: "dd/mm/yy"
}
```

**Time Picker (24-hour format):**

```javascript
calendar: {
  timeOnly: true,
  hourFormat: 24
}
```

**DateTime Picker with Restrictions:**

```javascript
calendar: {
  showTime: true,
  minDate: new Date(2023, 0, 1),
  maxDate: new Date(2023, 11, 31),
  hourFormat: 12
}
```

**Month/Year Picker:**

```javascript
calendar: {
  dateFormat: "mm/yy",
  monthNavigator: true,
  yearNavigator: true
}
```

## Styling

The component uses PrimeReact's CSS classes and includes responsive design with:

- Flexbox layouts
- Grid system for form layouts
- PrimeReact component styling

## Dependencies

- React
- PrimeReact components
- xlsx for Excel export
- file-saver for file downloads

## Implementation Notes

1. The component maintains internal state for filtering, pagination, and editing
2. All CRUD operations are handled through callback functions
3. The table supports lazy loading for large datasets
4. Transformers can be used to modify data display without affecting source data
5. The component is highly configurable through the config object
6. Date fields now support advanced calendar configurations with full backward compatibility

## Customization

You can extend the component by:

- Adding new field types to the `renderFilter` and `renderFormField` functions
- Customizing the action buttons and toolbar
- Modifying the dialog forms for specific use cases
- Adding validation to form fields
- Extending the calendar configuration with additional PrimeReact Calendar properties
