import React, { useState, useMemo, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { Checkbox } from "primereact/checkbox";
import { RadioButton } from "primereact/radiobutton";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { ProgressSpinner } from "primereact/progressspinner";
import { Toolbar } from "primereact/toolbar";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
import { Chip } from "primereact/chip";
import { Tag } from "primereact/tag";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const GenericTable = ({
  config,
  onFetchData,
  onSave,
  onDelete,
  onCreate,
  transformers = {},
  title = "Data Table",
  enableExport = true,
  enableEditing = true,
  enableDelete = true,
  enableCreate = true,
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [filters, setFilters] = useState({});
  const [editingRow, setEditingRow] = useState(null);
  const [displayFilters, setDisplayFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);
  const [createDialog, setCreateDialog] = useState(false);
  const [newRow, setNewRow] = useState({});
  const toast = useRef(null);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null,
    sortOrder: null,
    filters: {},
  });

  useEffect(() => {
    loadData();
  }, [lazyParams]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await onFetchData(lazyParams);
      setData(response.data || []);
      setTotalRecords(response.totalRecords || response.data?.length || 0);
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Failed to load data",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const onPage = (event) => {
    setLazyParams({
      ...lazyParams,
      first: event.first,
      rows: event.rows,
      page: event.page,
    });
  };

  const onSort = (event) => {
    setLazyParams({
      ...lazyParams,
      sortField: event.sortField,
      sortOrder: event.sortOrder,
      first: 0,
    });
  };

  const onFilter = (event) => {
    event.first = 0;
    setLazyParams(event);
  };

  const transformedData = useMemo(() => {
    return data.map((row) => {
      const newRow = { ...row };
      Object.keys(transformers).forEach((key) => {
        if (newRow[key] !== undefined) {
          newRow[key] = transformers[key](newRow[key]);
        }
      });
      return newRow;
    });
  }, [data, transformers]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(transformedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `${title.replace(/\s+/g, "_")}.xlsx`);
  };

  const renderFilter = (field) => {
    const fieldConfig = config.fields.find((f) => f.key === field);
    if (!fieldConfig?.filterable) return null;

    switch (fieldConfig.type) {
      case "date":
        return (
          <Calendar
            value={filters[field]}
            onChange={(e) => setFilters({ ...filters, [field]: e.value })}
            showIcon
            dateFormat={fieldConfig.calendar?.dateFormat || "mm/dd/yy"}
            selectionMode={fieldConfig.calendar?.selectionMode || "single"}
            showTime={fieldConfig.calendar?.showTime || false}
            timeOnly={fieldConfig.calendar?.timeOnly || false}
            showButtonBar={fieldConfig.calendar?.showButtonBar || false}
            minDate={fieldConfig.calendar?.minDate}
            maxDate={fieldConfig.calendar?.maxDate}
            monthNavigator={fieldConfig.calendar?.monthNavigator || false}
            yearNavigator={fieldConfig.calendar?.yearNavigator || false}
            yearRange={fieldConfig.calendar?.yearRange}
            hourFormat={fieldConfig.calendar?.hourFormat || "24"}
            className="w-full"
          />
        );
      case "dropdown":
        return (
          <Dropdown
            value={filters[field]}
            options={fieldConfig.options}
            onChange={(e) => setFilters({ ...filters, [field]: e.value })}
            placeholder="Select"
            showClear
            className="w-full"
          />
        );
      case "multiselect":
        return (
          <MultiSelect
            value={filters[field] || []}
            options={fieldConfig.options}
            onChange={(e) => setFilters({ ...filters, [field]: e.value })}
            placeholder="Select Options"
            display="chip"
            className="w-full"
          />
        );
      case "checkbox":
        return (
          <div className="flex flex-column gap-2">
            {fieldConfig.options?.map((option) => (
              <div key={option.value} className="flex align-items-center">
                <Checkbox
                  inputId={`${field}-${option.value}`}
                  checked={filters[field]?.includes(option.value) || false}
                  onChange={(e) => {
                    const currentValues = filters[field] || [];
                    let newValues;

                    if (e.checked) {
                      newValues = [...currentValues, option.value];
                    } else {
                      newValues = currentValues.filter(
                        (v) => v !== option.value
                      );
                    }

                    setFilters({ ...filters, [field]: newValues });
                  }}
                />
                <label htmlFor={`${field}-${option.value}`} className="ml-2">
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        );
      case "radio":
        return (
          <div className="flex flex-column gap-2">
            {fieldConfig.options?.map((option) => (
              <div key={option.value} className="flex align-items-center">
                <RadioButton
                  inputId={`${field}-${option.value}`}
                  value={option.value}
                  checked={filters[field] === option.value}
                  onChange={(e) => setFilters({ ...filters, [field]: e.value })}
                />
                <label htmlFor={`${field}-${option.value}`} className="ml-2">
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        );
      case "textarea":
        return (
          <InputTextarea
            value={filters[field] || ""}
            onChange={(e) =>
              setFilters({ ...filters, [field]: e.target.value })
            }
            rows={3}
            placeholder={`Enter ${fieldConfig.label}`}
            className="w-full"
          />
        );
      default:
        return (
          <InputText
            value={filters[field] || ""}
            onChange={(e) =>
              setFilters({ ...filters, [field]: e.target.value })
            }
            placeholder={`Enter ${fieldConfig.label}`}
            className="w-full"
          />
        );
    }
  };

  const applyFilters = () => {
    setLazyParams({
      ...lazyParams,
      filters: { ...filters },
      first: 0,
    });
    setDisplayFilters(false);
  };

  const clearFilters = () => {
    setFilters({});
    setLazyParams({
      ...lazyParams,
      filters: {},
      first: 0,
    });
  };

  const renderCellContent = (rowData, field) => {
    const value = rowData[field.key];

    if (field.type === "multiselect" && Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((val, index) => (
            <Chip key={index} label={val} className="text-sm" />
          ))}
        </div>
      );
    }

    if (field.type === "checkbox") {
      return (
        <Tag
          value={value ? "Yes" : "No"}
          severity={value ? "success" : "danger"}
        />
      );
    }

    if (field.type === "radio" && field.options) {
      const option = field.options.find((opt) => opt.value === value);
      return option ? option.label : value;
    }

    return value;
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex gap-2">
        {enableEditing && (
          <Button
            icon="pi pi-pencil"
            className="p-button-rounded p-button-success"
            onClick={() => setEditingRow({ ...rowData })}
          />
        )}
        {enableDelete && (
          <Button
            icon="pi pi-trash"
            className="p-button-rounded p-button-danger"
            onClick={() => {
              setRowToDelete(rowData);
              setDeleteDialog(true);
            }}
          />
        )}
      </div>
    );
  };

  const leftToolbarTemplate = () => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-filter"
          label="Filters"
          onClick={() => setDisplayFilters(true)}
          className="p-button-outlined"
        />
        <Button
          icon="pi pi-refresh"
          tooltip="Refresh"
          onClick={loadData}
          className="p-button-outlined p-button-help"
        />
        {enableCreate && (
          <Button
            icon="pi pi-plus"
            label="Add New"
            onClick={() => setCreateDialog(true)}
            className="p-button-outlined p-button-success"
          />
        )}
      </div>
    );
  };

  const rightToolbarTemplate = () => {
    return (
      <div className="flex gap-2">
        {enableExport && (
          <Button
            icon="pi pi-file-excel"
            label="Export"
            onClick={exportToExcel}
            className="p-button-success"
          />
        )}
      </div>
    );
  };

  const renderFormField = (field, value, onChange, isEditing = true) => {
    switch (field.type) {
      case "dropdown":
        return (
          <Dropdown
            value={value}
            options={field.options}
            onChange={(e) => onChange(field.key, e.value)}
            placeholder={`Select ${field.label}`}
            className="w-full"
            disabled={!isEditing && field.readOnly}
          />
        );
      case "multiselect":
        return (
          <MultiSelect
            value={value || []}
            options={field.options}
            onChange={(e) => onChange(field.key, e.value)}
            placeholder={`Select ${field.label}`}
            display="chip"
            className="w-full"
            disabled={!isEditing && field.readOnly}
          />
        );
      case "checkbox":
        return (
          <Checkbox
            inputId={field.key}
            checked={value || false}
            onChange={(e) => onChange(field.key, e.checked)}
            disabled={!isEditing && field.readOnly}
          />
        );
      case "radio":
        return (
          <div className="flex flex-column gap-2">
            {field.options?.map((option) => (
              <div key={option.value} className="flex align-items-center">
                <RadioButton
                  inputId={`${field.key}-${option.value}`}
                  value={option.value}
                  checked={value === option.value}
                  onChange={(e) => onChange(field.key, e.value)}
                  disabled={!isEditing && field.readOnly}
                />
                <label
                  htmlFor={`${field.key}-${option.value}`}
                  className="ml-2"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        );
      case "textarea":
        return (
          <InputTextarea
            value={value || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
            rows={3}
            placeholder={field.label}
            className="w-full"
            disabled={!isEditing && field.readOnly}
          />
        );
      case "date":
        return (
          <Calendar
            value={value ? new Date(value) : null}
            onChange={(e) => onChange(field.key, e.value)}
            showIcon
            dateFormat={field.calendar?.dateFormat || "dd/mm/yy"}
            selectionMode={field.calendar?.selectionMode || "single"}
            showTime={field.calendar?.showTime || false}
            timeOnly={field.calendar?.timeOnly || false}
            showButtonBar={field.calendar?.showButtonBar || false}
            minDate={field.calendar?.minDate}
            maxDate={field.calendar?.maxDate}
            monthNavigator={field.calendar?.monthNavigator || false}
            yearNavigator={field.calendar?.yearNavigator || false}
            yearRange={field.calendar?.yearRange}
            hourFormat={field.calendar?.hourFormat || "24"}
            className="w-full"
            disabled={!isEditing && field.readOnly}
          />
        );
      default:
        return (
          <InputText
            value={value || ""}
            onChange={(e) => onChange(field.key, e.target.value)}
            placeholder={field.label}
            className="w-full"
            disabled={!isEditing && field.readOnly}
          />
        );
    }
  };

  return (
    <div className="card">
      <Toast ref={toast} />

      <Toolbar
        left={leftToolbarTemplate}
        right={rightToolbarTemplate}
        className="mb-4"
      />

      <Dialog
        header="Filter Data"
        visible={displayFilters}
        onHide={() => setDisplayFilters(false)}
        style={{ width: "50vw" }}
        footer={
          <div>
            <Button
              label="Clear"
              icon="pi pi-times"
              onClick={clearFilters}
              className="p-button-text"
            />
            <Button
              label="Apply"
              icon="pi pi-check"
              onClick={applyFilters}
              autoFocus
            />
          </div>
        }
      >
        <div className="p-fluid grid">
          {config.fields
            .filter((field) => field.filterable)
            .map((field) => (
              <div key={field.key} className="field col-12 md:col-6">
                <label htmlFor={field.key} className="font-bold block mb-2">
                  {field.label}
                </label>
                {renderFilter(field.key)}
              </div>
            ))}
        </div>
      </Dialog>

      <DataTable
        value={transformedData}
        paginator
        rows={lazyParams.rows}
        totalRecords={totalRecords}
        lazy
        first={lazyParams.first}
        onPage={onPage}
        onSort={onSort}
        sortField={lazyParams.sortField}
        sortOrder={lazyParams.sortOrder}
        loading={loading}
        emptyMessage="No records found"
      >
        {config.fields.map((field) => (
          <Column
            key={field.key}
            field={field.key}
            header={field.label}
            sortable={field.sortable !== false}
            // filter={field.filterable}
            body={(rowData) => renderCellContent(rowData, field)}
          />
        ))}
        {(enableEditing || enableDelete) && (
          <Column body={actionBodyTemplate} header="Actions" />
        )}
      </DataTable>

      <Dialog
        header="Edit Row"
        visible={!!editingRow}
        onHide={() => setEditingRow(null)}
        style={{ width: "50vw" }}
        footer={
          <div>
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setEditingRow(null)}
              className="p-button-text"
            />
            <Button
              label="Save"
              icon="pi pi-check"
              onClick={async () => {
                try {
                  await onSave(editingRow);
                  setEditingRow(null);
                  loadData();
                  toast.current.show({
                    severity: "success",
                    summary: "Success",
                    detail: "Record updated successfully",
                    life: 3000,
                  });
                } catch (error) {
                  toast.current.show({
                    severity: "error",
                    summary: "Error",
                    detail: "Failed to update record",
                    life: 3000,
                  });
                }
              }}
              autoFocus
            />
          </div>
        }
      >
        {editingRow && (
          <div className="p-fluid grid">
            {config.fields.map((field) => (
              <div key={field.key} className="field col-12">
                <label htmlFor={field.key} className="font-bold block mb-2">
                  {field.label}
                </label>
                {renderFormField(
                  field,
                  editingRow[field.key],
                  (fieldKey, value) =>
                    setEditingRow({ ...editingRow, [fieldKey]: value })
                )}
              </div>
            ))}
          </div>
        )}
      </Dialog>

      <Dialog
        header="Create New Record"
        visible={createDialog}
        onHide={() => setCreateDialog(false)}
        style={{ width: "50vw" }}
        footer={
          <div>
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={() => setCreateDialog(false)}
              className="p-button-text"
            />
            <Button
              label="Save"
              icon="pi pi-check"
              onClick={async () => {
                try {
                  await onCreate(newRow);
                  setCreateDialog(false);
                  setNewRow({});
                  loadData();
                  toast.current.show({
                    severity: "success",
                    summary: "Success",
                    detail: "Record created successfully",
                    life: 3000,
                  });
                } catch (error) {
                  toast.current.show({
                    severity: "error",
                    summary: "Error",
                    detail: "Failed to create record",
                    life: 3000,
                  });
                }
              }}
              autoFocus
            />
          </div>
        }
      >
        <div className="p-fluid grid">
          {config.fields.map((field) => (
            <div key={field.key} className="field col-12">
              <label htmlFor={field.key} className="font-bold block mb-2">
                {field.label}
              </label>
              {renderFormField(field, newRow[field.key], (fieldKey, value) =>
                setNewRow({ ...newRow, [fieldKey]: value })
              )}
            </div>
          ))}
        </div>
      </Dialog>

      <ConfirmDialog
        visible={deleteDialog}
        onHide={() => setDeleteDialog(false)}
        message="Are you sure you want to delete this record?"
        header="Delete Confirmation"
        icon="pi pi-exclamation-triangle"
        accept={async () => {
          try {
            await onDelete(rowToDelete);
            setDeleteDialog(false);
            loadData();
            toast.current.show({
              severity: "success",
              summary: "Success",
              detail: "Record deleted successfully",
              life: 3000,
            });
          } catch (error) {
            toast.current.show({
              severity: "error",
              summary: "Error",
              detail: "Failed to delete record",
              life: 3000,
            });
          }
        }}
        reject={() => setDeleteDialog(false)}
      />

      {loading && (
        <div className="flex justify-content-center align-items-center">
          <ProgressSpinner
            style={{ width: "50px", height: "50px" }}
            strokeWidth="8"
          />
        </div>
      )}
    </div>
  );
};

export default GenericTable;
