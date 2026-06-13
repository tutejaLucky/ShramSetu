import { isPlaceholderDisplayValue } from '@/lib/utils';
import { ColDef } from 'ag-grid-community';

const actionCellRenderer = (params: any) => {
  const { toggleShowDetails } = params.context;

  return (
    <div className="flex">
      <button
        onClick={() => toggleShowDetails(params.data)}
        className="text-teal-500 hover:text-teal-600"
        aria-label="Show Name"
      >
        {(() => {
          const full = `${params.data.empFirstName ?? ''} ${params.data.empLastName ?? ''}`.trim();
          return isPlaceholderDisplayValue(full) ? '' : full;
        })()}
      </button>
    </div>
  );
};

export const columnDefs: ColDef[] = [
  { headerName: '#', field: 'text', maxWidth: 120, minWidth: 100, valueGetter: 'node.rowIndex + 1' },
  {
    headerName: '',
    field: 'employeeID',
    width: 50,
    maxWidth: 50,
    checkboxSelection: true,
    headerCheckboxSelection: true,
    suppressMenu: true,
    sortable: false,
    filter: false,
  },
  {
    headerName: 'Full Name',
    field: 'firstName',
    sortable: true,
    filter: true,
    flex: 1,
    minWidth: 200,
    cellRenderer: actionCellRenderer,
    filterValueGetter: (params: any) => {
      return `${params.data.empFirstName || ''} ${params.data.empLastName || ''}`;
    },
  },

  {
    headerName: 'Phone',
    field: 'empMobile',
    sortable: true,
    filter: true,
    flex: 1,
     minWidth: 150,
  },
  {
    headerName: 'E-mail',
    field: 'empEmail',
    sortable: true,
    filter: true,
    flex: 1,
     minWidth: 200,
  },
  { headerName: 'DOB', field: 'empDOB', sortable: true, filter: true, flex: 1, minWidth: 150, },
  {
    headerName: 'Gender',
    field: 'empGender',
    sortable: true,
    filter: true,
    flex: 1,
     minWidth: 80,
  },
  {
    headerName: 'Aadhar',
    field: 'adhaar',
    sortable: true,
    filter: true,
    flex: 1,
     minWidth: 180,
  },
  {
    headerName: 'Department',
    field: 'empDepartment',
    sortable: true,
    filter: true,
    flex: 1,
     minWidth: 180,
  },
    {
    headerName: 'Designation',
    field: 'empDesignation',
    sortable: true,
    filter: true,
    flex: 1,
      minWidth: 180,
  },
  {
    headerName: 'InsertedAt',
    field: 'empInsertedAt',
    sortable: true,
    filter: true,
    flex: 1,
      minWidth: 180,
  },
];
