import React, { useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '@/store';
import {
  fetchContractors,
  type Contractor,
} from '@/features/admin/adminPageSlice';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import Loading from '@/components/reusable/Loading';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import UpdateContractorForm from '@/components/shared/UpdateContractorForm';
import { toProperCaseName } from '@/lib/utils';
import { Edit } from 'lucide-react';

const ListContractor: React.FC = () => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedContractor, setSelectedContractor] =
    useState<Contractor | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { contractors, contractorLoading } = useSelector(
    (state: RootState) => state.adminPage,
  );

  const defaultColDef = useMemo(
    () => ({
      filter: 'agTextColumnFilter',
      floatingFilter: true,
    }),
    [],
  );

  useEffect(() => {
    dispatch(fetchContractors());
  }, [dispatch]);

  const handleEditClick = (contractor: Contractor) => {
    setSelectedContractor(contractor);
    setSheetOpen(true);
  };

  const handleSheetOpenChange = (open: boolean) => {
    setSheetOpen(open);
    if (!open) setSelectedContractor(null);
  };

  const onUpdateSuccess = () => {
    dispatch(fetchContractors());
    setSheetOpen(false);
    setSelectedContractor(null);
  };

  const statusCellRenderer = (params: ICellRendererParams) => {
    const status = params.value as string | undefined;
    if (status === 'A') {
      return (
        <span className="font-medium text-green-600">Active</span>
      );
    }
    if (status === 'INA') {
      return (
        <span className="font-medium text-red-600">Inactive</span>
      );
    }
    return <span className="text-muted-foreground">{status ?? '—'}</span>;
  };

  const actionCellRenderer = (params: any) => {
    const row = params.data as Contractor;
    return (
      <div className="flex items-center h-full">
        <button
          type="button"
          onClick={() => handleEditClick(row)}
          className="text-teal-500 hover:text-teal-600 cursor-pointer bg-transparent border-none p-1 rounded hover:bg-teal-50 transition-colors"
          aria-label="Edit contractor"
          title="Edit contractor"
        >
          <Edit size={18} />
        </button>
      </div>
    );
  };

  const columnDefs: ColDef[] = [
    {
      headerName: '#',
      field: 'text',
      flex: 1,
      valueGetter: 'node.rowIndex + 1',
      minWidth: 90,
    },
    {
      headerName: 'Contractor Name',
      field: 'name',
      flex: 1,
      minWidth: 200,
      valueFormatter: (p) => toProperCaseName(p.value ?? ''),
    },
    {
      headerName: 'Contractor Mobile',
      field: 'mobile',
      flex: 1,
      minWidth: 200,
    },
    {
      headerName: 'Contract Name',
      field: 'contactName',
      flex: 1,
      minWidth: 200,
      valueFormatter: (p) => toProperCaseName(p.value ?? ''),
    },
    {
      headerName: 'Contract Mobile',
      field: 'contactMobile',
      flex: 1,
      minWidth: 200,
    },
    { headerName: 'PAN No', field: 'panNo', flex: 1, minWidth: 200 },
    { headerName: 'GST No', field: 'gstNo', flex: 1, minWidth: 200 },
    { headerName: 'Email', field: 'email', flex: 1, minWidth: 200 },
    { headerName: 'Address', field: 'address', flex: 1, minWidth: 200 },
    {
      headerName: 'Status',
      field: 'activeStatus',
      flex: 1,
      minWidth: 200,
      cellRenderer: statusCellRenderer,
    },
    {
      headerName: 'Actions',
      field: 'contractorID',
      width: 100,
      cellRenderer: actionCellRenderer,
      filter: false,
      sortable: false,
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-75px)] p-4">
      {contractorLoading && <Loading />}
      <div className="ag-theme-quartz h-full">
        <AgGridReact
          rowData={contractors ?? []}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          pagination={true}
          paginationPageSize={20}
          suppressCellFocus={true}
        />
      </div>

      <Sheet open={sheetOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-xl overflow-y-auto"
        >
          <SheetHeader>
            <SheetTitle>Update Contractor</SheetTitle>
          </SheetHeader>
          {selectedContractor && (
            <UpdateContractorForm
              contractor={selectedContractor}
              onSuccess={onUpdateSuccess}
              onCancel={() => handleSheetOpenChange(false)}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default ListContractor;
